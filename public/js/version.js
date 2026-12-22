async function showVersion() {
    const response = await fetch("/api/version");
    const { version, deployedAt } = await response.json();

    setInterval(() => {
        const s = Math.floor((Date.now() - new Date(deployedAt)) / 1000);
        const time = `${Math.floor(s / 86400)}d ${Math.floor(s / 3600) % 24}h ${Math.floor(s / 60) % 60}m ${s % 60}s`;
        document.getElementById("version").textContent = `Version ${version} · deployed for ${time}`;
    }, 1000);
}

showVersion();