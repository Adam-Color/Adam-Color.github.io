// Used by donate.html?software=<Name>
// Looks up the latest GitHub release for the given software, picks the
// installer for the visitor's OS, and starts the download automatically.

// Only software listed here can be downloaded (prevents arbitrary redirects).
const SOFTWARE = {
    AppUsageGUI: {
        repo: 'Adam-Color/AppUsageGUI',
        windows: 'WINDOWS',
        macos: 'macOS',
        linux: 'LINUX_x86_64',
        linuxArm: 'LINUX_aarch64',
    },
};

function detectOS() {
    const ua = navigator.userAgent;
    if (/iPhone|iPad|iPod/.test(ua)) return 'unknown';
    if (ua.includes('Win')) return 'windows';
    if (ua.includes('Mac')) return 'macos';
    if (ua.includes('Android')) return 'unknown';
    if (ua.includes('Linux')) return 'linux';
    return 'unknown';
}

async function startDownload() {
    const name = new URLSearchParams(window.location.search).get('software');
    const sw = SOFTWARE[name];
    const status = document.getElementById('download-status');
    const link = document.getElementById('download-link');

    if (!sw) {
        // Visited the donate page directly; no download to start.
        document.getElementById('download-box').style.display = 'none';
        return;
    }

    const releasesUrl = `https://github.com/${sw.repo}/releases/latest`;
    link.href = releasesUrl;
    document.querySelectorAll('.software-name').forEach(el => el.textContent = name);

    let url = null;
    try {
        const response = await fetch(`https://api.github.com/repos/${sw.repo}/releases/latest`);
        const data = await response.json();
        // Skip checksum files that share the installer's name
        const find = key => key && data.assets.find(a => a.name.includes(key) && !a.name.endsWith('.sha256'))?.browser_download_url;
        const os = detectOS();
        if (os === 'macos') url = find(sw.macos);
        else if (os === 'windows') url = find(sw.windows);
        else if (os === 'linux') url = find(/aarch64|arm64/i.test(navigator.userAgent) ? sw.linuxArm : sw.linux);
    } catch (error) {
        console.error('Error fetching latest release:', error);
    }

    if (url) {
        link.href = url;
        status.textContent = 'Your download should begin shortly.';
        // The release asset is served as an attachment, so this downloads
        // the file without leaving the donate page.
        setTimeout(() => { window.location.href = url; }, 800);
    } else {
        status.textContent = 'Choose your download from the releases page.';
        link.textContent = 'Go to Releases';
        link.target = '_blank';
    }
}

window.addEventListener('load', startDownload);
