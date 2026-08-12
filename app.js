const API =
"https://script.google.com/macros/s/AKfycbzNMRMUD8oHw5p4QiXVErBMJQopPcxjjyPpxNMP3D8lleartKuCG4xr8siBUMgmx0BEMg/exec";


/* =========================================
   API REQUEST
========================================= */

async function apiRequest(data) {

    console.log("API REQUEST:", data);

    const response = await fetch(API, {
        method: "POST",
        body: JSON.stringify(data)
    });

    console.log(
        "HTTP STATUS:",
        response.status
    );

    const text = await response.text();

    console.log(
        "API RESPONSE:",
        text
    );

    if (!response.ok) {
        throw new Error(
            "HTTP Error: " + response.status
        );
    }

    try {

        return JSON.parse(text);

    } catch (error) {

        throw new Error(
            "Invalid API response: " + text
        );
    }
}


/* =========================================
   REGISTER
========================================= */

async function register(event) {

    event.preventDefault();


    const nameElement =
        document.getElementById(
            "registerName"
        );

    const emailElement =
        document.getElementById(
            "registerEmail"
        );

    const passwordElement =
        document.getElementById(
            "registerPassword"
        );

    const messageElement =
        document.getElementById(
            "registerMessage"
        );

    const buttonElement =
        document.getElementById(
            "registerButton"
        );


    if (
        !nameElement ||
        !emailElement ||
        !passwordElement
    ) {

        console.error(
            "Register fields not found"
        );

        return;
    }


    const name =
        nameElement.value.trim();

    const email =
        emailElement.value.trim();

    const password =
        passwordElement.value;


    if (!name) {

        messageElement.innerText =
            "Please enter your name.";

        return;
    }


    if (!email) {

        messageElement.innerText =
            "Please enter your email.";

        return;
    }


    if (!password) {

        messageElement.innerText =
            "Please enter your password.";

        return;
    }


    if (password.length < 6) {

        messageElement.innerText =
            "Password must contain at least 6 characters.";

        return;
    }


    if (buttonElement) {

        buttonElement.disabled = true;

        buttonElement.innerText =
            "Creating account...";
    }


    try {

        const result =
            await apiRequest({

                action: "register",

                name: name,

                email: email,

                password: password

            });


        console.log(
            "REGISTER RESULT:",
            result
        );


        if (!result.success) {

            messageElement.innerText =
                result.message ||
                "Registration failed.";

            if (buttonElement) {

                buttonElement.disabled = false;

                buttonElement.innerText =
                    "Create Account";
            }

            return;
        }


        localStorage.setItem(
            "v2_user",
            JSON.stringify(
                result.user
            )
        );


        messageElement.innerText =
            "Account created successfully!";


        setTimeout(function() {

            window.location.href =
                "dashboard.html";

        }, 1000);


    } catch (error) {

        console.error(
            "REGISTER ERROR:",
            error
        );


        messageElement.innerText =
            "Could not connect to the server. Check Apps Script deployment.";


        if (buttonElement) {

            buttonElement.disabled = false;

            buttonElement.innerText =
                "Create Account";
        }
    }
}


/* =========================================
   LOGIN
========================================= */

async function login(event) {

    event.preventDefault();


    const emailElement =
        document.getElementById(
            "loginEmail"
        );

    const passwordElement =
        document.getElementById(
            "loginPassword"
        );

    const messageElement =
        document.getElementById(
            "loginMessage"
        );

    const buttonElement =
        document.getElementById(
            "loginButton"
        );


    if (
        !emailElement ||
        !passwordElement
    ) {

        console.error(
            "Login fields not found"
        );

        return;
    }


    const email =
        emailElement.value.trim();

    const password =
        passwordElement.value;


    if (!email) {

        if (messageElement) {
            messageElement.innerText =
                "Please enter your email.";
        }

        return;
    }


    if (!password) {

        if (messageElement) {
            messageElement.innerText =
                "Please enter your password.";
        }

        return;
    }


    if (buttonElement) {

        buttonElement.disabled = true;

        buttonElement.innerText =
            "Logging in...";
    }


    try {

        const result =
            await apiRequest({

                action: "login",

                email: email,

                password: password

            });


        console.log(
            "LOGIN RESULT:",
            result
        );


        if (!result.success) {

            if (messageElement) {

                messageElement.innerText =
                    result.message ||
                    "Invalid email or password.";
            }


            if (buttonElement) {

                buttonElement.disabled = false;

                buttonElement.innerText =
                    "Login";
            }

            return;
        }


        /* Save logged-in user */

        localStorage.setItem(
            "v2_user",
            JSON.stringify(
                result.user
            )
        );


        if (messageElement) {

            messageElement.innerText =
                "Login successful!";
        }


        setTimeout(function() {

            window.location.href =
                "dashboard.html";

        }, 500);


    } catch (error) {

        console.error(
            "LOGIN ERROR:",
            error
        );


        if (messageElement) {

            messageElement.innerText =
                "Could not connect to the server.";
        }


        if (buttonElement) {

            buttonElement.disabled = false;

            buttonElement.innerText =
                "Login";
        }
    }
}


/* =========================================
   LOGOUT
========================================= */

function logout() {

    localStorage.removeItem(
        "v2_user"
    );

    window.location.href =
        "login.html";
}


/* =========================================
   CURRENT USER
========================================= */

function getCurrentUser() {

    try {

        const user =
            localStorage.getItem(
                "v2_user"
            );

        if (!user) {
            return null;
        }

        return JSON.parse(user);

    } catch (error) {

        console.error(error);

        return null;
    }
}


/* =========================================
   PROTECT DASHBOARD
========================================= */

function requireLogin() {

    const user =
        getCurrentUser();

    if (!user) {

        window.location.href =
            "login.html";

        return null;
    }

    return user;
}


/* =========================================
   HTML ESCAPE
========================================= */

function escapeHTML(value) {

    return String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}
