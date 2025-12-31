
// SECTION select

const navLinks = document.querySelectorAll(".nav-link");
const sections = document.querySelectorAll(".app-section");
initPlanets();

navLinks.forEach(link => {
  link.addEventListener("click", e => {
    e.preventDefault();

    let targetSectionId = "";

    if (link.id === "today-in-space-button") {
      targetSectionId = "today-in-space";
    } else if (link.id === "LaunchesBtn") {
      targetSectionId = "launches";
    }else if (link.id === "PlanetsBtn") {
      targetSectionId = "planets";
    }


    if (!targetSectionId) return;

    sections.forEach(sec => sec.classList.add("hidden"));
    document.getElementById(targetSectionId).classList.remove("hidden");

    navLinks.forEach(l => {
      l.classList.remove("bg-blue-500/10", "text-blue-400");
      l.classList.add("text-slate-300");
    });
     link.classList.remove("text-slate-300");

    link.classList.add("bg-blue-500/10", "text-blue-400");

    if (link.id === "LaunchesBtn") {
      displayLaunches();
    }
  });
});


// getData from api method

async function getData(url) {
  try {
    const res = await fetch(url);
    const data = await res.json();

    if (url.includes("https://solar-system-opendata-proxy.vercel.app/api/planets")) {
      return data.bodies || [];
    }

    // API الإطلاقات
    if (url.includes("https://ll.thespacedevs.com/2.3.0/launches/upcoming/?format=json")) {
      return data.results || [];
    }

    return [];
  } catch (e) {
    console.error("Fetch Error:", e);
    return [];
  }
}




// DISPLAY LAUNCHES

async function displayLaunches() {
  const launches = await getData(
    "https://ll.thespacedevs.com/2.3.0/launches/upcoming/?format=json"
  );

  if (!launches.length) return;

  launches.sort(
    (a, b) => new Date(a.window_start) - new Date(b.window_start)
  );

  const featured = launches[0];
  const others = launches.slice(1);

  
  // last card
  
  document.getElementById("name").innerHTML = featured.name || "N/A";
  document.getElementById("descrabtion").innerHTML =
    featured.mission?.description || "No description";

  document.getElementById("badg1").innerHTML =
    featured.launch_service_provider?.name || "Unknown";

  document.getElementById("badg2").innerHTML =
    featured.rocket?.configuration?.name || "Unknown";

  if (featured.window_start) {
    const d = new Date(featured.window_start);
    document.getElementById("data").innerHTML = d.toDateString();
    document.getElementById("time").innerHTML =
      d.toUTCString().split(" ")[4] + " UTC";
  }

  document.getElementById("Location").innerHTML =
    featured.pad?.name || "Unknown";

  document.getElementById("Country").innerHTML =
    featured.pad?.location?.country_code || "N/A";

  // featured image
  const featuredImg = document.getElementById("featured-image");
  featuredImg.src =
    featured.image?.image_url ||
    featured.image?.thumbnail_url ||
    "/images/launch-placeholder.png";

  featuredImg.alt = featured.name || "Launch image";

  
  // GRID cards
 
  const grid = document.getElementById("launches-grid");
  grid.innerHTML = "";

  others.forEach((launch, index) => {
    const date = launch.window_start
      ? new Date(launch.window_start)
      : null;

    let badge = "TBD";
    if (index < 3) badge = "Go";
    else if (index < 6) badge = "TBC";

    const img =
      launch.image?.thumbnail_url ||
      launch.image?.image_url ||
      "/images/launch-placeholder.png";

    grid.innerHTML += `
      <div class="bg-slate-800/50 border border-slate-700 rounded-2xl overflow-hidden hover:border-blue-500/30 transition-all group cursor-pointer flex flex-col">

        <!-- IMAGE -->
        <div class="relative h-48 overflow-hidden">
          <img 
            src="${img}" 
            alt="${launch.name}"
            class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
            onerror="this.onerror=null;this.src='/images/launch-placeholder.png';"
          >

          <!-- overlay -->
          <div class="absolute inset-0 bg-linear-to-t from-slate-900/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>

          <!-- badge -->
          <span class="absolute top-3 right-3 px-3 py-1 bg-green-500/90 text-white rounded-full text-xs font-semibold">
            ${badge}
          </span>
        </div>

        <!-- CONTENT -->
        <div class="p-5 flex flex-col justify-between flex-1">
          <div>
            <h4 class="font-bold text-lg mb-2 line-clamp-2 group-hover:text-blue-400 transition-colors">
              ${launch.name || "No name"}
            </h4>

            <p class="text-sm text-slate-400 flex items-center gap-2 mb-1">
              <i class="fas fa-building text-xs"></i>
              ${launch.launch_service_provider?.name || "Unknown"}
            </p>

            <p class="text-sm text-slate-400 flex items-center gap-2 mb-1">
              <i class="fas fa-calendar text-xs"></i>
              ${date ? date.toDateString() : "N/A"}
            </p>

            <p class="text-sm text-slate-400 flex items-center gap-2">
              <i class="fas fa-clock text-xs"></i>
              ${date ? date.toUTCString().split(" ")[4] + " UTC" : "N/A"}
            </p>
          </div>

          <div class="flex items-center gap-2 pt-4 border-t border-slate-700 mt-4">
            <button class="flex-1 px-4 py-2 bg-slate-700 rounded-lg hover:bg-slate-600 transition-colors text-sm font-semibold">
              Details
            </button>
            <button class="px-3 py-2 bg-slate-700 rounded-lg hover:bg-slate-600 transition-colors">
              <i class="far fa-heart"></i>
            </button>
          </div>
        </div>

      </div>
    `;
  });
}



// DISPLAY PLANET DATA


function displayPlanetData(planet) {

  
  document.getElementById("planet-detail-image").src = planet.image || "";
  document.getElementById("planet-detail-name").innerHTML = planet.englishName || "Unknown";
  document.getElementById("planet-detail-description").innerHTML =
    planet.description || "No description available.";

  
  document.getElementById("planet-distance").innerHTML =
    planet.semimajorAxis ? (planet.semimajorAxis / 1e6).toFixed(2) + " M km" : "N/A";

  document.getElementById("planet-radius").innerHTML =
    planet.meanRadius ? planet.meanRadius.toLocaleString() + " km" : "N/A";

  document.getElementById("planet-mass").innerHTML =
    planet.mass
      ? `${planet.mass.massValue} ×10<sup>${planet.mass.massExponent}</sup> kg`
      : "N/A";

  document.getElementById("planet-density").innerHTML =
    planet.density ? planet.density + " g/cm³" : "N/A";

  document.getElementById("planet-orbital-period").innerHTML =
    planet.sideralOrbit ? planet.sideralOrbit + " days" : "N/A";

  document.getElementById("planet-rotation").innerHTML =
    planet.sideralRotation ? planet.sideralRotation + " hours" : "N/A";

  
  document.getElementById("planet-moons").innerHTML =
    Array.isArray(planet.moons) ? planet.moons.length : 0;

  document.getElementById("planet-gravity").innerHTML =
    planet.gravity ? planet.gravity + " m/s²" : "N/A";

  document.getElementById("planet-perihelion").innerHTML =
    planet.perihelion ? (planet.perihelion / 1e6).toFixed(2) + " M km" : "N/A";

  document.getElementById("planet-aphelion").innerHTML =
    planet.aphelion ? (planet.aphelion / 1e6).toFixed(2) + " M km" : "N/A";

  document.getElementById("planet-eccentricity").innerHTML =
    planet.eccentricity ?? "N/A";

  document.getElementById("planet-inclination").innerHTML =
    planet.inclination ?? "N/A";

  document.getElementById("planet-axial-tilt").innerHTML =
    planet.axialTilt ?? "N/A";

  document.getElementById("planet-temp").innerHTML =
    planet.avgTemp ? planet.avgTemp + " °C" : "N/A";

  document.getElementById("planet-escape").innerHTML =
    planet.escape ? planet.escape + " m/s" : "N/A";

  
  document.getElementById("planet-discoverer").innerHTML =
    planet.discoveredBy || "Unknown";

  document.getElementById("planet-discovery-date").innerHTML =
    planet.discoveryDate || "Unknown";

  document.getElementById("planet-body-type").innerHTML =
    planet.bodyType || "N/A";

 
  document.getElementById("planet-volume").innerHTML =
    planet.vol?.volValue ? planet.vol.volValue + " km³" : "N/A";
}




//  PLANET CARDS AND EVENTS


async function initPlanets() {
  
  const planetsData = await getData("https://solar-system-opendata-proxy.vercel.app/api/planets");

 
  const allPlantes = Array.from(document.querySelectorAll(".planet-card"));

  allPlantes.forEach((card) => {
    card.addEventListener("click", () => {
      const planetName = card.querySelector("h4")?.textContent?.trim();
      if (!planetName) return;

      
      const planetObject = planetsData.find(
        p => p.englishName?.toLowerCase() === planetName.toLowerCase()
      );

      
      if (planetObject) displayPlanetData(planetObject);
      else console.warn("Planet not found in API data:", planetName);
    });
  });
}

// get date for Today in Space
let apodData = null;

// GET TODAY DATE IN YYYY-MM-DD

function getTodayDate() {
  const today = new Date();
  const yyyy = today.getFullYear();
  const mm = String(today.getMonth() + 1).padStart(2, "0");
  const dd = String(today.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}


// DISPLAY  DATA

function displayAPODData(data) {
  const apodImage = document.getElementById("apod-image");
  apodImage.src = data.url;
  apodImage.alt = data.title;

  const apodTitle = document.getElementById("apod-title");
  const apodDate = document.getElementById("apod-date");
  const apodDateDetail = document.getElementById("apod-date-detail");
  const apodDateSpan = document.querySelector(".date-input-wrapper span");

  apodTitle.innerHTML = data.title;
  apodDate.innerHTML = `Astronomy Picture of the Day - ${new Date(data.date).toLocaleDateString("en-US", {month:"long", day:"numeric", year:"numeric"})}`;
  apodDateDetail.innerHTML = new Date(data.date).toLocaleDateString("en-US");
  apodDateSpan.innerHTML = new Date(data.date).toLocaleDateString("en-US", {month:"short", day:"numeric", year:"numeric"});

  const apodExplanation = document.getElementById("apod-explanation");
  apodExplanation.innerHTML = data.explanation;

  const apodCopyright = document.getElementById("apod-copyright");
  apodCopyright.innerHTML = data.copyright ? `© ${data.copyright}` : "© NASA";
}
// get data
async function fetchAPOD(date) {
  const apiKey = "JdCFyIgcOThtQBLztaMgaMRrTcpKFr3gC8gTm1NN";
  const url = `https://api.nasa.gov/planetary/apod?api_key=${apiKey}&date=${date}`;

  const loading = document.getElementById("apod-loading");
  const apodImage = document.getElementById("apod-image");

  apodImage.src = "";
  apodImage.classList.add("hidden");

  loading.classList.remove("hidden");

  try {
    const res = await fetch(url);
    const data = await res.json();
    apodImage.classList.remove("hidden");
    apodData=data;

  loading.classList.add("hidden");

    if (data.code) {
      console.error("API Error:", data.msg);
      loading.querySelector("p").textContent = "Data not found.";
      return;
    }

    displayAPODData(data);
  } catch (e) {
    console.error("Fetch error:", e);
    loading.querySelector("p").textContent = "Failed to load data.";
  } 
}


// INIT APOD 

function initAPOD() {
  const dateInput = document.getElementById("apod-date-input");
  const loadBtn = document.getElementById("load-date-btn");
  const todayBtn = document.getElementById("today-apod-btn");
  const viewFullBtn = document.getElementById("view-full-btn"); // الزرار الجديد

  const today = getTodayDate();
  dateInput.value = today;
  fetchAPOD(today);

  loadBtn.addEventListener("click", () => {
    const selectedDate = dateInput.value;
    if (selectedDate) fetchAPOD(selectedDate);
  });

  todayBtn.addEventListener("click", () => {
    dateInput.value = today;
    fetchAPOD(today);
  });

  viewFullBtn.addEventListener("click", () => {
    if (apodData && apodData.url) {
      window.open(apodData.url, "_blank");
    } else {
      alert("الصورة غير متاحة حاليا.");
    }
  });
}



// CALL INIT

initAPOD();




