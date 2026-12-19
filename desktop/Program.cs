using System.Net;
using System.Net.Sockets;
using System.Reflection;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

namespace Dorm3DViewer;

internal static class Program
{
    [STAThread]
    private static void Main()
    {
        ApplicationConfiguration.Initialize();
        Application.Run(new MainForm());
    }
}

internal sealed class MainForm : Form
{
    private readonly WebView2 _webView;
    private readonly EmbeddedAssetServer _server;

    public MainForm()
    {
        Text = "宿舍獨立床位 3D 互動模擬器（精準實測尺寸）";
        Width = 1380;
        Height = 860;
        StartPosition = FormStartPosition.CenterScreen;
        BackColor = Color.FromArgb(17, 19, 24);

        _server = new EmbeddedAssetServer();
        _server.Start();

        _webView = new WebView2
        {
            Dock = DockStyle.Fill,
            DefaultBackgroundColor = Color.FromArgb(17, 19, 24),
        };
        Controls.Add(_webView);

        Load += async (_, _) => await InitWebViewAsync();
        FormClosing += (_, _) => _server.Dispose();
    }

    private async Task InitWebViewAsync()
    {
        try
        {
            var userDataDir = Path.Combine(
                Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
                "Dorm3DViewer",
                "WebView2"
            );
            var env = await CoreWebView2Environment.CreateAsync(null, userDataDir);
            await _webView.EnsureCoreWebView2Async(env);

            _webView.CoreWebView2.Settings.IsStatusBarEnabled = false;
            _webView.CoreWebView2.Settings.AreDefaultContextMenusEnabled = true;
            _webView.CoreWebView2.Settings.AreDevToolsEnabled = true;
            _webView.Source = new Uri(_server.BaseUrl);
        }
        catch (Exception ex)
        {
            MessageBox.Show(
                "無法啟動 WebView2 視窗（請確認系統已安裝 Microsoft Edge WebView2 Runtime）：\n\n" + ex.Message,
                "Dorm3DViewer 啟動失敗",
                MessageBoxButtons.OK,
                MessageBoxIcon.Error
            );
        }
    }
}

internal sealed class EmbeddedAssetServer : IDisposable
{
    private readonly HttpListener _listener = new();
    private readonly CancellationTokenSource _cts = new();
    private readonly Assembly _asm = Assembly.GetExecutingAssembly();
    private readonly Dictionary<string, string> _resourceMap = new(StringComparer.OrdinalIgnoreCase);

    public string BaseUrl { get; }

    public EmbeddedAssetServer()
    {
        foreach (var name in _asm.GetManifestResourceNames())
        {
            if (name.StartsWith("web/", StringComparison.OrdinalIgnoreCase))
            {
                var rel = name["web/".Length..];
                _resourceMap[rel] = name;
            }
        }

        int port = GetFreePort();
        BaseUrl = $"http://127.0.0.1:{port}/";
        _listener.Prefixes.Add(BaseUrl);
    }

    public void Start()
    {
        _listener.Start();
        _ = Task.Run(() => ServeLoopAsync(_cts.Token));
    }

    private async Task ServeLoopAsync(CancellationToken ct)
    {
        while (!ct.IsCancellationRequested)
        {
            HttpListenerContext ctx;
            try
            {
                ctx = await _listener.GetContextAsync();
            }
            catch
            {
                break;
            }

            _ = Task.Run(() => HandleRequest(ctx), ct);
        }
    }

    private void HandleRequest(HttpListenerContext ctx)
    {
        try
        {
            var rawPath = Uri.UnescapeDataString(ctx.Request.Url?.AbsolutePath ?? "/").TrimStart('/');
            if (string.IsNullOrEmpty(rawPath)) rawPath = "index.html";

            if (_resourceMap.TryGetValue(rawPath, out var resName))
            {
                using var stream = _asm.GetManifestResourceStream(resName);
                if (stream is not null)
                {
                    ctx.Response.StatusCode = 200;
                    ctx.Response.ContentType = GetMimeType(rawPath);
                    ctx.Response.Headers["Cache-Control"] = "no-cache";
                    ctx.Response.ContentLength64 = stream.Length;
                    stream.CopyTo(ctx.Response.OutputStream);
                    ctx.Response.OutputStream.Close();
                    return;
                }
            }

            ctx.Response.StatusCode = 404;
            ctx.Response.Close();
        }
        catch
        {
            try { ctx.Response.Abort(); } catch { }
        }
    }

    private static string GetMimeType(string path) => Path.GetExtension(path).ToLowerInvariant() switch
    {
        ".html" => "text/html; charset=utf-8",
        ".css" => "text/css; charset=utf-8",
        ".js" or ".mjs" => "application/javascript; charset=utf-8",
        ".json" => "application/json; charset=utf-8",
        ".png" => "image/png",
        ".jpg" or ".jpeg" => "image/jpeg",
        ".svg" => "image/svg+xml",
        ".glb" => "model/gltf-binary",
        _ => "application/octet-stream",
    };

    private static int GetFreePort()
    {
        using var tcp = new TcpListener(IPAddress.Loopback, 0);
        tcp.Start();
        return ((IPEndPoint)tcp.LocalEndpoint).Port;
    }

    public void Dispose()
    {
        _cts.Cancel();
        try { _listener.Stop(); } catch { }
        try { _listener.Close(); } catch { }
    }
}
