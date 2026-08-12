const API =
"https://script.google.com/macros/s/AKfycbzNMRMUD8oHw5p4QiXVErBMJQopPcxjjyPpxNMP3D8lleartKuCG4xr8siBUMgmx0BEMg/exec";


/* =====================================
   API REQUEST
===================================== */

async function apiRequest(data) {

    console.log("Sending API request:", data);

    const response = await fetch(API, {
        method: "POST",
        headers: {
            "Content-Type": "text/plain;charset=utf-8"
        },
        body: JSON.stringify(data)
    });

    const text = await response.text();

    console.log("API response:", text);

    try {

        return JSON.parse(text);

    } catch (error) {

        throw new Error(
            "Invalid API response: " + text
        );
    }
}


/* =====================================
   REGISTER
===================================== */

async function register(event) {

    event.preventDefault();

    const nameInput =
        document.getElementById("registerName");

    const emailInput =
        document.getElementById("registerEmail");

    const passwordInput =
        document.getElementById("registerPassword");

    const button =
        document.getElementById("registerButton");

    const message =
        document.getElementById("registerMessage");


    const name =
        nameInput.value.trim();

    const email =
        emailInput.value.trim();

    const password =
        passwordInput.value;


    console.log("Register data:", {
        name: name,
        email: email,
        passwordLength: password.length
    });


    /* Frontend validation */

    if (!name) {

        showRegisterMessage(
            "Please enter your name.",
            false
        );

        nameInput.focus();

        return;
    }


    if (!email) {

        showRegisterMessage(
            "Please enter your email.",
            false
        );

        emailInput.focus();

        return;
    }


    if (!password) {

        showRegisterMessage(
            "Please enter your password.",
            false
        );

        passwordInput.focus();

        return;
    }


    if (password.length < 6) {

        showRegisterMessage(
            "Password must contain at least 6 characters.",
            false
        );

        passwordInput.focus();

        return;
    }


    button.disabled = true;

    button.innerText =
        "Creating account...";


    try {

        const result =
            await apiRequest({

                action: "register",

                name: name,

                email: email,

                password: password

            });


        console.log(
            "Register result:",
            result
        );


        if (!result.success) {

            showRegisterMessage(
                result.message ||
                "Registration failed.",
                false
            );

            button.disabled = false;

            button.innerText =
                "Create Account";

            return;
        }


        showRegisterMessage(
            "Account created successfully!",
            true
        );


        /* Save user */

        if (result.user) {

            localStorage.setItem(
                "v2_user",
                JSON.stringify(result.user)
            );
        }


        button.innerText =
            "Success!";


        setTimeout(function() {

            window.location.href =
                "dashboard.html";

        }, 1000);


    } catch (error) {

        console.error(
            "REGISTER ERROR:",
            error
        );


        showRegisterMessage(
            "Could not connect to the server. Check your Apps Script deployment.",
            false
        );


        button.disabled = false;

        button.innerText =
            "Create Account";
    }
}


/* =====================================
   REGISTER MESSAGE
===================================== */

function showRegisterMessage(text, success) {

    const message =
        document.getElementById(
            "registerMessage"
        );


    message.innerHTML = `
        <div class="msg ${success ? "ok" : "bad"}">
            ${escapeHTML(text)}
        </div>
    `;
}


/* =====================================
   HTML ESCAPE
===================================== */

function escapeHTML(value) {

    return String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}
