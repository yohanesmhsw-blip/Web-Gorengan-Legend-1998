function createSnowfall(){
    const container = document.getElementById("snowfall");
    if(!container) return;

    const symbols = ["❄", "❅", "❆", "✧", "•"];
    const isMobile = window.innerWidth < 600;
    const totalSnow = isMobile ? 75 : 145;
    const fragment = document.createDocumentFragment();

    container.innerHTML = "";

    for(let i = 0; i < totalSnow; i++){
        const flake = document.createElement("span");
        const size = Math.random() * (isMobile ? 12 : 17) + 6;
        const duration = Math.random() * 13 + 9;
        const swayDuration = Math.random() * 3 + 2;
        const delay = Math.random() * -22;
        const drift = (Math.random() * 100 - 50).toFixed(0) + "px";
        const opacity = (Math.random() * .55 + .35).toFixed(2);

        flake.className = "snowflake";
        flake.textContent = symbols[Math.floor(Math.random() * symbols.length)];
        flake.style.left = (Math.random() * 100).toFixed(2) + "%";
        flake.style.fontSize = size.toFixed(1) + "px";
        flake.style.animationDuration = duration.toFixed(1) + "s, " + swayDuration.toFixed(1) + "s";
        flake.style.animationDelay = delay.toFixed(1) + "s, " + delay.toFixed(1) + "s";
        flake.style.setProperty("--snow-drift", drift);
        flake.style.setProperty("--snow-opacity", opacity);

        fragment.appendChild(flake);
    }

    container.appendChild(fragment);
}

createSnowfall();

let snowResizeTimer;
window.addEventListener("resize", function(){
    clearTimeout(snowResizeTimer);
    snowResizeTimer = setTimeout(createSnowfall, 250);
});
