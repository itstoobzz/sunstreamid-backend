function continueOrder() {
  const input = document.getElementById("licenseInput").value;
  if (!input || input < 1 || input > 10) {
    alert("Please enter a number between 1 and 10.");
    return;
  }
  alert(`You selected ${input} license(s). Redirecting to checkout soon!`);
}

const hamburger = document.getElementById('hamburger');
const navMenu = document.querySelector('.navbar nav');

hamburger.addEventListener('click', () => {
  navMenu.classList.toggle('open');
  hamburger.classList.toggle('active'); // optional: animate hamburger
});

// Optional: close menu on link click (mobile)
document.querySelectorAll('.navbar nav ul li a').forEach(link => {
  link.addEventListener('click', () => {
    if(navMenu.classList.contains('open')){
      navMenu.classList.remove('open');
      hamburger.classList.remove('active');
    }
  });
});



document.addEventListener("DOMContentLoaded", () => {
  // Helper function to load HTML sections dynamically
  function loadSection(targetId, filePath, callback) {
    fetch(filePath)
      .then(res => res.text())
      .then(data => {
        document.getElementById(targetId).innerHTML = data;
        if (callback) callback(); // run extra JS after load
      })
      .catch(err => console.error(`Error loading ${filePath}:`, err));
  }

  // ==== SECTION LOADS ====
  loadSection("pricing", "pricing.html");
//   loadSection("movieSection", "movie-details.html");
//   loadSection("watchTrailerSection", "watch-trailer.html", trailerSectionLogic);
//   loadSection("upcomingTickets", "upcoming-tickets.html");
//   loadSection("subscribe", "subscribe.html");
//   loadSection("upcomingEvents", "upcoming-events.html");
//   loadSection("footer", "footer.html");
  });