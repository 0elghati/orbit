const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const tunnelConfigFile = path.join(__dirname, '..', 'tunnel-config.json');
const environmentFile = path.join(__dirname, '..', 'Environment.ts');

function updateEnvironmentFallback(domain) {
  try {
    let envContent = fs.readFileSync(environmentFile, 'utf8');
    // Update the fallback value - handles both empty string and existing domain
    envContent = envContent.replace(
      /let tunnelDomain = '[^']*'; \/\/ fallback/,
      `let tunnelDomain = '${domain}'; // fallback`,
    );
    fs.writeFileSync(environmentFile, envContent, 'utf8');
    console.log(`✓ Environment.ts fallback updated: ${domain}`);
  } catch (error) {
    console.error(`✗ Failed to update Environment.ts: ${error.message}`);
  }
}

// ⚠️ IMPORTANT: Update the port to match your backend API port
const cloudflared = spawn('cloudflared', ['tunnel', '--url', 'https://localhost:44329']);

let domainCaptured = false;

cloudflared.stdout.on('data', data => {
  const output = data.toString();
  console.log(output);

  if (!domainCaptured) {
    // Extract tunnel URL from output (format: https://xxxxx.trycloudflare.com)
    const urlMatch = output.match(/https:\/\/([a-z0-9-]+\.trycloudflare\.com)/);
    if (urlMatch) {
      const domain = urlMatch[1];
      fs.writeFileSync(tunnelConfigFile, JSON.stringify({ domain }, null, 2), 'utf8');
      updateEnvironmentFallback(domain);
      console.log(`\n✓ Tunnel domain saved: ${domain}`);
      domainCaptured = true;
    }
  }
});

cloudflared.stderr.on('data', data => {
  const output = data.toString();
  console.error(output);

  if (!domainCaptured) {
    // Also check stderr for the URL (cloudflared sometimes outputs there)
    const urlMatch = output.match(/https:\/\/([a-z0-9-]+\.trycloudflare\.com)/);
    if (urlMatch) {
      const domain = urlMatch[1];
      fs.writeFileSync(tunnelConfigFile, JSON.stringify({ domain }, null, 2), 'utf8');
      updateEnvironmentFallback(domain);
      console.log(`\n✓ Tunnel domain saved: ${domain}`);
      domainCaptured = true;
    }
  }
});

cloudflared.on('close', code => {
  console.log(`Cloudflared process exited with code ${code}`);
});
