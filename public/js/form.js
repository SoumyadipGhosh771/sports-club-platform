let currentTab = 0;
showTab(currentTab);

function showTab(n) {
    let tabs = document.getElementsByClassName("tab");
    tabs[n].style.display = "block";

    document.getElementById("prevBtn").style.display = n === 0 ? "none" : "inline";

    document.getElementById("nextBtn").innerHTML =
        n === (tabs.length - 1) ? "Submit" : "Next";

    fixStepIndicator(n);
}

function nextPrev(n) {
    let tabs = document.getElementsByClassName("tab");

    // Hide tab
    tabs[currentTab].style.display = "none";

    // Change tab
    currentTab = currentTab + n;

    // Submit form
    if (currentTab >= tabs.length) {
        document.getElementById("regForm").submit();
        return false;
    }

    showTab(currentTab);
}

function fixStepIndicator(n) {
    let steps = document.getElementsByClassName("step");
    for (let i = 0; i < steps.length; i++)
        steps[i].classList.remove("active");

    steps[n].classList.add("active");
}

/* MOBILE VALIDATION */
document.getElementById("mobile").addEventListener("input", function () {
    this.value = this.value.replace(/\D/g, "");
    if (this.value.length > 10) this.value = this.value.slice(0, 10);
});

/* EMAIL VALIDATION */
document.getElementById("email").addEventListener("input", function () {
    const pattern = /\S+@\S+\.\S+/;
    if (!pattern.test(this.value)) {
        this.style.border = "2px solid red";
    } else {
        this.style.border = "2px solid green";
    }
});

/* AGE AUTO CALC */
document.getElementById("dob").addEventListener("change", function () {
    let dob = new Date(this.value);
    let diff = Date.now() - dob.getTime();
    let age = new Date(diff).getUTCFullYear() - 1970;
    document.getElementById("age").value = age;
});

/* FILE SIZE VALIDATION */
document.getElementById("photo").addEventListener("change", function () {
    if (this.files[0].size > 1 * 1024 * 1024) {
        alert("Image must be ≤ 1MB");
        this.value = "";
    }
});