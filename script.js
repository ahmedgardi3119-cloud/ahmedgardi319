(() => {
  "use strict";
  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  const button = document.getElementById("copy-email");
  if (button) {
    button.addEventListener("click", async () => {
      const email = "ahmedgardi.3119@gmail.com";
      try {
        await navigator.clipboard.writeText(email);
        button.textContent = "Copied!";
      } catch {
        button.textContent = email;
      }
      window.setTimeout(() => { button.textContent = "Copy email"; }, 2200);
    });
  }
})();
