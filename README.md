# Ruffle Flash Arcade

A minimalist web portal to play 6 classic Flash games directly in your browser without Flash Player, powered by [Ruffle](https://ruffle.rs).

👉 **[PLAY NOW ONLINE]([https://github.io](https://leomarietto1.github.io/Ruffle-Flash-Games-webpage/))**

---

## 🎮 Included Games

| Game | Year | Genre |
| :--- | :--- | :--- |
| **Interactive Buddy** | 2005 | Sandbox / Physics |
| **Line Rider** | 2006 | Sandbox / Drawing |
| **Bash the Computer** | 2004 | Stress Relief / Arcade |
| **Escaping the Prison** | 2010 | Point-and-Click / Comedy |
| **Papa's Pizzeria** | 2007 | Time Management / Cooking |
| **Motherload** | 2004 | Digging / Adventure |

---

## 💻 How to Run Locally
Because modern browsers block local `.swf` files when opened directly via `file://`, you need a local web server to run the portal offline:

1. Clone this repository or download the latest `.zip` from the [Releases](../../releases) page.
2. Open a terminal inside the project folder and start a local server:
   * **Python:**
     ```bash
     python -m http.server 8000
     ```
   * **Node.js:**
     ```bash
     npx serve
     ```
   * **VS Code:** Open the folder and click **Go Live** (using the *Live Server* extension).
3. Open `http://localhost:8000` in your browser and click on any game card to start playing.
