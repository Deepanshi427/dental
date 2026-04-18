(function () {
  function init() {
    const socket = io("http://localhost:3003");

    const button = document.createElement("div");
    button.innerText = "💬";
    Object.assign(button.style, {
      position: "fixed",
      bottom: "20px",
      right: "20px",
      width: "60px",
      height: "60px",
      borderRadius: "50%",
      background: "#007bff",
      color: "#fff",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      cursor: "pointer",
      fontSize: "24px",
      zIndex: "9999"
    });

    document.body.appendChild(button);

    const box = document.createElement("div");
    Object.assign(box.style, {
      position: "fixed",
      bottom: "90px",
      right: "20px",
      width: "300px",
      height: "400px",
      background: "#e2dddd",
      border: "1px solid #ccc",
      borderRadius: "10px",
      display: "none",
      flexDirection: "column",
      zIndex: "9999"
    });

    const messages = document.createElement("div");
    messages.style.flex = "1";
    messages.style.padding = "10px";
    messages.style.overflowY = "auto";

    const input = document.createElement("input");
    input.placeholder = "Type...";
    input.style.padding = "10px";
    input.style.border = "none";
    input.style.borderTop = "1px solid #ccc";

    box.appendChild(messages);
    box.appendChild(input);
    document.body.appendChild(box);

    button.onclick = () => {
      box.style.display = box.style.display === "none" ? "flex" : "none";
    };

    input.addEventListener("keypress", (e) => {
      if (e.key === "Enter") {
        const msg = input.value;
        if (!msg) return;

        addMsg("You", msg);
        const pageContent = document.body.innerText.substring(0, 2000); // Limit to 2000 characters
        socket.emit("user-message", { msg, pageContent });
        input.value = "";
      }
    });

    socket.on("bot-message", (msg) => {
      addMsg("Bot", msg);
    });

    function addMsg(sender, text) {
      const div = document.createElement("div");
      div.innerHTML = `<b>${sender}:</b> ${text}`;
      messages.appendChild(div);
      messages.scrollTop = messages.scrollHeight;
    }
  }

  if (!window.io) {
    const script = document.createElement('script');
    script.src = 'https://cdn.socket.io/4.7.2/socket.io.min.js';
    document.head.appendChild(script);
    script.onload = () => { init(); };
  } else {
    init();
  }
})();