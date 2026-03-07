function genPassword() {
    var lengthEl = document.getElementById('length');
    var length = parseInt(lengthEl && lengthEl.value) || 12;
    if (length < 1) length = 12;

    var hasLower = document.getElementById('lowercase') ? document.getElementById('lowercase').checked : true;
    var hasUpper = document.getElementById('uppercase') ? document.getElementById('uppercase').checked : true;
    var hasNumbers = document.getElementById('numbers') ? document.getElementById('numbers').checked : true;
    var hasSymbols = document.getElementById('symbols') ? document.getElementById('symbols').checked : false;

    var apiKeyEl = document.getElementById('apiKey');
    var apiKey = apiKeyEl ? apiKeyEl.value.trim() : '';

    var passwordInput = document.getElementById('password');
    if (!passwordInput) return;

    // If user provided an API key, try API Ninjas endpoint first
    if (apiKey) {
        var params = [];
        params.push('length=' + encodeURIComponent(length));
        params.push('lowercase=' + (hasLower ? 'true' : 'false'));
        params.push('uppercase=' + (hasUpper ? 'true' : 'false'));
        params.push('numbers=' + (hasNumbers ? 'true' : 'false'));
        params.push('special=' + (hasSymbols ? 'true' : 'false'));

        var url = 'https://api.api-ninjas.com/v1/password?' + params.join('&');
        fetch(url, { headers: { 'X-Api-Key': apiKey } })
            .then(function (res) {
                // try json first, then text
                return res.json().catch(function () { return res.text(); });
            })
            .then(function (data) {
                var pass = '';
                if (typeof data === 'string') pass = data;
                else if (data && data.password) pass = data.password;
                else if (Array.isArray(data) && data.length) pass = data[0];
                if (!pass) {
                    // fallback to local generator
                    pass = localGenerate(length, hasLower, hasUpper, hasNumbers, hasSymbols);
                }
                passwordInput.value = pass;
            })
            .catch(function () {
                // on any error, fallback to local generator
                passwordInput.value = localGenerate(length, hasLower, hasUpper, hasNumbers, hasSymbols);
            });
        return;
    }

    // Local generation
    passwordInput.value = localGenerate(length, hasLower, hasUpper, hasNumbers, hasSymbols);
}

function localGenerate(length, hasLower, hasUpper, hasNumbers, hasSymbols) {
    var lower = 'abcdefghijklmnopqrstuvwxyz';
    var upper = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    var nums = '0123456789';
    var syms = '!@#$%^&*()-_=+[]{};:,.<>/?';

    var chars = '';
    if (hasLower) chars += lower;
    if (hasUpper) chars += upper;
    if (hasNumbers) chars += nums;
    if (hasSymbols) chars += syms;

    if (!chars) chars = lower + upper + nums; // default

    var password = '';
    for (var i = 0; i < length; i++) {
        var randomNumber = Math.floor(Math.random() * chars.length);
        password += chars.charAt(randomNumber);
    }
    return password;
}

function copyPassword() {
    var copyText = document.getElementById('password');
    if (!copyText) return;
    var value = copyText.value || '';
    navigator.clipboard.writeText(value).then(function () {
        // small visual feedback - briefly change placeholder
        var old = copyText.placeholder;
        copyText.placeholder = 'Copied!';
        setTimeout(function () { copyText.placeholder = old; }, 900);
    }).catch(function () {
        // fallback: select and try execCommand (old browsers)
        try {
            copyText.removeAttribute('readonly');
            copyText.select();
            document.execCommand('copy');
            copyText.setAttribute('readonly', true);
        } catch (e) { }
    });
}