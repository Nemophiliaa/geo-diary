// Get All Containers 
const locationContainer = document.getElementById('locationContainer');
const noteContainer = document.getElementById('noteContainer'); 
const searchInputContainer = document.getElementById('searchInputContainer'); 

// Get Book Counter 
const noteCounter = document.getElementById('noteCounter');

// Get Warning Message 
const warningMessage = document.getElementById('warningMessage'); 

// Get All Inputs 
const fTitle = document.getElementById('fTitle');
const fDescription = document.getElementById('fDescription');  
const fSearch = document.getElementById('fSearch'); 

// Create Debounce Delay 
let debounceDelay; 

// Create Location Class & Note Class 
class locationClass {
    constructor(lat,lon) {
        this.lat = lat; 
        this.lon = lon; 
    }
}

class noteClass {
  static idCounter = 0;
  constructor(lat, lon, title, description,date) {
    this.id = ++noteClass.idCounter;
    this.lat = lat;
    this.lon = lon;
    this.title = title;
    this.description = description;
    this.date = date;
  }
}

// Get all Buttons
const saveNoteBtn = document.getElementById('saveNoteBtn'); 
const seeAllBtn = document.getElementById('seeAllBtn'); 

// Create Load Animation 
const showLoadAnimation = () => {
    const spinner = document.createElement('div');
    spinner.className = `load-animation flex flex-col justify-center items-center`; 
    spinner.innerHTML = 
    `
    <!-- Spinner --> 
    <div class="rounded-full border-2 border-slate-100 border-b-[#1B978E] mb-3.5 animate-spin"> 
    </div> 

    <p class="text-slate-500">Mengambil Lokasi...</p>
    `
    ; 

    locationContainer.appendChild(spinner); 
}

const hideLoadAnimation = () => {
    const spinner = document.querySelector('.load-animation'); 
    if(spinner) {
        spinner?.remove(); 
    }
}

// Create Location Card 
const generateLocationCard = (data) => {
    locationContainer.innerHTML = ``; 

    const card = document.createElement('div');
    card.className = `location-card animate__animated animate__fadeInUp`; 
    card.innerHTML = 
    `
    <!-- Header Card --> 
    <header class="grid grid-cols-2 gap-5.5 mb-5.5">
        <!-- Latitude --> 
        <div class="p-5 rounded-2xl bg-[#F4F8FA]">
            <h1 class="tracking-wider text-slate-500 text-lg mb-3.5 uppercase">Latitude</h1> 
            <p class="font-semibold text-xl break-words">${data.lat}</p>
        </div> 

        <!-- Longtitude --> 
        <div class="p-5 rounded-2xl bg-[#F4F8FA]">
            <h1 class="tracking-wider text-slate-500 text-lg mb-3.5 uppercase">Longtitude</h1> 
            <p class="font-semibold text-xl break-words">${data.lon}</p>
        </div>
    </header>

    <!-- Button --> 
    <div class="grid gap-5.5">
        <a target="_blank" href="https://maps.google.com/?q=${data.lat},${data.lon}" class="bg-[#DDF7F4] text-[#1B978E] text-xl px-5.5 py-3.5 rounded-2xl flex gap-3.5 justify-center items-center text-center hover:bg-[#DDF7F4]/50 duration-200 transition-all"> 
            <i class="fa-solid fa-up-right-from-square"></i>
            Lihat Di Google Map
        </a>    

        <button type="button" class="update-location-button bg-transparent border border-[#1B978E] text-[#1B978E] rounded-2xl text-xl cursor-pointer flex gap-3.5 px-5.5 py-3.5 items-center justify-center text-center hover:bg-[#1B978E] hover:text-slate-100 transition-all duration-200">
            <i class="fa-solid fa-location-arrow"></i>
            Perbarui Lokasi
        </button>
    </div>  
    `
    ; 

    locationContainer.appendChild(card); 

    // Get Update Location Button 
    const updateLocationBtn = card.querySelector('.update-location-button'); 
    updateLocationBtn.addEventListener('click' , (e) => {
        e.preventDefault(); 
        getLocation(); 
    });
}

// Generate Note Card 
const generateNoteCard = (data) => {
  const card = document.createElement('div');
  card.className = `note-card animate__animated animate__fadeIn bg-white p-7.5 shadow-md shadow-slate-800/15 rounded-2xl`;

  card.innerHTML = `
    <!-- Header Card -->
    <header class="flex items-center justify-between mb-4">
      <!-- Title -->
      <h1 class="text-xl font-semibold truncate">${data.title}</h1>

      <!-- Delete Toggle -->
      <button type="button" 
        class="delete-toggle cursor-pointer rounded-xl h-10 w-10 flex items-center justify-center text-lg  text-slate-500 hover:bg-red-500/15 hover:text-red-500 transition-all duration-200">
        <i class="fa-regular fa-trash-can"></i>
      </button>
    </header>

    <!-- Body Card -->
    <div class="text-slate-500 space-y-4">
      <!-- Description -->
      <p class="leading-relaxed">${data.description}</p>

      <!-- Date -->
      <div class="flex items-center gap-2 text-sm">
        <i class="fa-regular fa-calendar"></i>
        <span>${data.date}</span>
      </div>

      <!-- Location -->
      <div class="flex items-center gap-2 text-sm">
        <i class="fa-solid fa-location-dot"></i>
        <div class="flex flex-col">
          <span>Lat : ${data.lat}</span>
          <span>Lon : ${data.lon}</span>
        </div>
      </div>
    </div>

    <!-- Footer Card -->
    <footer class="mt-5">
      <a target="_blank" href="https://maps.google.com/?q=${data.lat},${data.lon}" 
        class="bg-[#F3F6F7] w-full text-slate-800 px-5.5 py-3.5 rounded-2xl flex gap-3.5 justify-center items-center text-center hover:bg-[#F3F6F7]/80 duration-200 transition-all">
        <i class="fa-solid fa-up-right-from-square"></i>
        Buka Di Maps
      </a>
    </footer>
  `;

  // Get Delete Toggle    
  const deleteToggle = card.querySelector('.delete-toggle');
  deleteToggle.addEventListener('click', (e) => {
    e.preventDefault(); 
    card.classList.remove('animate__fadeInUp');
    card.classList.add('animate__fadeOut');
    
    card.addEventListener('animationend', () => {
        card?.remove();

        // Local Storage 
        let notes = JSON.parse(localStorage.getItem('notes')) || []; 
        notes = notes.filter(n => n.id !== data.id);  

        localStorage.setItem('notes', JSON.stringify(notes));  

        // Chek See All button 
        checkSeeAllBtn(); 

        // Check Empty Message
        checkNoteEmptyMessage(); 

        // Update Note Counter Text Content 
        noteCounter.textContent = document.querySelectorAll('.note-card').length; 

        // Alert
        Swal.fire({
            icon : `info`, 
            title : `Delete Note Success!`, 
            toast : true, 
            timer : 1500, 
            position : `bottom-right`, 
            showConfirmButton : false 
        }); 
    })
  })


  noteContainer.appendChild(card);
};

// Create Succes Callback 
const succesCallback = async (pos) => {
    const lat = pos.coords.latitude; 
    const lon = pos.coords.longitude; 

    showLoadAnimation(); 

    await new Promise(resolve => requestAnimationFrame(resolve)); 

    setTimeout(hideLoadAnimation, 1000);

    // Create New Location 
    const newLocation = new locationClass(lat,lon); 

    // Generate Card 
    generateLocationCard(newLocation); 
  
    // locale Storage   
    localStorage.setItem('location', JSON.stringify(newLocation)); 

    // Check Empty Message 
    checkLocationEmptyMessage(); 

    // Alert 
    Swal.fire({ 
        icon : `success`, 
        title : `Added New Location!` , 
        toast : true, 
        timer : 1500, 
        position : `bottom-right`, 
        showConfirmButton : false  
    });  
}

// Create Erorr Callback
const erorrCallback = () => {
    Swal.fire({
        icon :  `info`, 
        title : `Please Allow Geo Diary To Use The App`, 
        toast : true, 
        timer : 1500, 
        position : `bottom-right`, 
        showConfirmButton : false 
    });
}

// Create Get Location Function 
const getLocation = () => {
    if(navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(succesCallback,erorrCallback,{enableHighAccuracy : true , timeout : Infinity , maximumAge : 6000});
    }else {
        Swal.fire({
            icon : `info`, 
            title : `Geolocation Not Supported By Browser`, 
            toast : true, 
            position : `bottom-right`, 
            timer : 1500 ,
            showConfirmButton : false
        });
    }
}

// Create Location Empty Message  
const checkLocationEmptyMessage = () => {
    // Get Empty Message 
    const emptyMessage = locationContainer.querySelector('.empty-message');  
    const hasLocationCard = locationContainer.querySelectorAll('.location-card').length > 0;
    if(!hasLocationCard) {
        // Change Warning Message Behavior 
        warningMessage.classList.remove('hidden');
        warningMessage.classList.add('flex'); 

        // Change Inputs Behavior
        fTitle.disabled = true; 
        fDescription.disabled = true;

        fTitle.classList.remove('cursor-pointer' , 'border-slate-500/25' , 'placeholder:text-slate-500'); 
        fTitle.classList.add('cursor-not-allowed' , 'border-slate-500/5' , 'placeholder:text-slate-500/35'); 
        
        fDescription.classList.remove('cursor-pointer' , 'border-slate-500/25' , 'placeholder:text-slate-500'); 
        fDescription.classList.add('cursor-not-allowed' , 'border-slate-500/5' , 'placeholder:text-slate-500/35'); 
        
        // Change Button Behavior 
        saveNoteBtn.disabled = true; 

        saveNoteBtn.classList.remove('cursor-pointer', 'from-[#1B978E]' , 'via-[#1F8AAD]' , 'to-[#2D74B7]', 'hover:scale-105'); 
        saveNoteBtn.classList.add('cursor-not-allowed', 'from-[#1B978E]/50' , 'via-[#1F8AAD]/50' , 'to-[#2D74B7]/50'); 

        if(!emptyMessage) {
            const emptyMessage = document.createElement('div');
            emptyMessage.className = `empty-message p-5.5 space-y-5.5`;
            emptyMessage.innerHTML = 
            `
            <!-- Header Card --> 
            <header class="flex justify-center items-center py-5.5">
                <!-- Icon --> 
                <div class="p-5 w-25 h-25 bg-[#D6F5F2] rounded-full text-[#1B988D] text-4xl flex items-center justify-center animate-bounce">
                    <i class="fa-solid fa-location-dot"></i> 
                </div>
            </header>

            <!-- Body Card --> 
            <div> 
                <p class="text-slate-500 text-center text-lg mb-5.5">Klik tombol di bawah untuk mendapatkan lokasi Anda</p> 
                
                <!-- Button --> 
                <div>
                    <button class="get-location-button w-fit mx-auto cursor-pointer bg-linear-to-r/oklch from-[#2EB6AF] via-[#2DB1BE] to-[#2DAAD0] font-semibold px-5.5 py-3.5 flex gap-3.5 text-center items-center justify-center text-slate-100 text-xl rounded-2xl shadow-sm hover:shadow-md hover:scale-105 transition-all duration-200">
                        <i class="fa-solid fa-location-dot"></i>
                        Dapatkan Lokasiku
                    </button> 
                </div>
            </div> 
            `
            ;

            locationContainer.appendChild(emptyMessage); 

            const getLocationBtn = emptyMessage.querySelector('.get-location-button'); 
            getLocationBtn.addEventListener('click', (e) => {
                e.preventDefault(); 
                getLocation(); 
            });

        }
    }else {
        emptyMessage?.remove(); 
        // Change Warning Messsage Behavior 
        warningMessage.classList.remove('flex'); 
        warningMessage.classList.add('hidden'); 

        // Change Inputs Behavior
        fTitle.disabled = false; 
        fDescription.disabled = false;
        
        fTitle.classList.remove('cursor-not-allowed' , 'border-slate-500/5' , 'placeholder:text-slate-500/35'); 
        fTitle.classList.add('cursor-pointer' , 'border-slate-500/25' , 'placeholder:text-slate-500'); 
        
        fDescription.classList.remove('cursor-not-allowed' , 'border-slate-500/5' , 'placeholder:text-slate-500/35'); 
        fDescription.classList.add('cursor-pointer' , 'border-slate-500/25' , 'placeholder:text-slate-500'); 
        
        // Change Button Behavior
        saveNoteBtn.disabled = false; 

        saveNoteBtn.classList.remove('cursor-not-allowed', 'from-[#1B978E]/50' , 'via-[#1F8AAD]/50' , 'to-[#2D74B7]/50'); 
        saveNoteBtn.classList.add('cursor-pointer', 'from-[#1B978E]' , 'via-[#1F8AAD]' , 'to-[#2D74B7]', 'hover:scale-105'); 
    }
}

// Create Note Empty Message 
const checkNoteEmptyMessage = () => {
    const emptyMessage = noteContainer.querySelector('.empty-message');
    const hasNoteCard = noteContainer.querySelectorAll('.note-card').length > 0;  
    if(!hasNoteCard) {
        // Change Search Input Container Behavior 
        searchInputContainer.classList.remove('block'); 
        searchInputContainer.classList.add('hidden');

        // Change Note Container Behavior 
        noteContainer.classList.remove('md:grid-cols-2','lg:grid-cols-3'); 

        if(!emptyMessage) {
            const emptyMessage = document.createElement('div');
            emptyMessage.className = `empty-message p-7.5 bg-white shadow-md shadow-slate-800/15 rounded-2xl`; 
            emptyMessage.innerHTML = 
            ` 
            <!-- Header Card --> 
            <header class="flex flex-col justify-center items-center gap-5.5  py-3.5">
                <!-- Icon --> 
                <div class="p-5 w-25 h-25 bg-[#D6F5F2] rounded-full text-[#1B988D] text-4xl flex items-center justify-center">
                    <i class="fa-regular fa-note-sticky"></i>
                </div>

                <h1 class="text-2xl font-semibold">Belum Ada Catatan</h1> 
            </header>

            <!-- Body Card --> 
            <div> 
                <p class="text-slate-500 text-center text-lg mb-5.5">Mulai buat catatan pertama Anda dengan mendapatkan lokasi dan mengisi form di atas.</p>                
            </div> 
            `
            ;

            noteContainer.appendChild(emptyMessage); 
        }
    }else {
        emptyMessage?.remove(); 
        // Change Search input Behavior 
        searchInputContainer.classList.remove('hidden'); 
        searchInputContainer.classList.add('block'); 

        // Change Note Container Behavior 
        noteContainer.classList.add('md:grid-cols-2', 'lg:grid-cols-3'); 
    }
}

// Create Check NotFoundMessage  
const checkNotFoundMessage = (keyword) => {
    const notFoundMessage = document.createElement('div'); 
    notFoundMessage.className = `not-found-message p-7.5 bg-white shadow-md shadow-slate-800/15 rounded-2xl`; 
    notFoundMessage.innerHTML = 
    `
    <!-- Header Card --> 
    <header class="flex flex-col justify-center items-center gap-5.5  py-3.5">
        <!-- Icon --> 
        <div class="p-5 w-25 h-25 bg-[#D6F5F2] rounded-full text-[#1B988D] text-4xl flex items-center justify-center">
            <i class="fa-solid fa-magnifying-glass"></i>
        </div>
        <h1 class="text-2xl font-semibold">Tidak Ditemukan</h1> 
    </header>
    <!-- Body Card --> 
    <div> 
        <p class="text-slate-500 text-center text-lg mb-5.5">Tidak ada catatan yang cocok dengan "${keyword}"</p> 
        
        <!-- button --> 
        <div class="flex justify-center items-center">
            <button class="delete-search-button cursor-pointer border-2 border-[#1B978E] text-[#1B978E] bg-transparent px-5.5 py-3.5 rounded-2xl text-center flex items-center justify-center hover:bg-[#1B978E] hover:text-slate-100 duration-200 transition-all"> Hapus Pencarian</button>   
        </div>  
    </div> 
    `
    ;

    // Get Delete Search Button 
    const deleteSearchBtn = notFoundMessage.querySelector('.delete-search-button');  
    deleteSearchBtn.addEventListener('click', (e) => {
        e.preventDefault(); 

        fSearch.value = ``; 
        fSearch.focus(); 

        notFoundMessage.remove(); 
        loadNoteData(); 
    });

    noteContainer.appendChild(notFoundMessage); 
} 

// Create Check SeeAllButton 
const checkSeeAllBtn = () => {
    const hasNoteCard = document.querySelectorAll('.note-card').length > 1;  
    if(hasNoteCard) {
        seeAllBtn.classList.remove('hidden'); 
        seeAllBtn.classList.add('flex'); 
    }else {
        seeAllBtn.classList.remove('flex');
        seeAllBtn.classList.add('hidden'); 
    }
}

// Event Listener Buttons
saveNoteBtn.addEventListener('click', (e) => {
    e.preventDefault(); 
    // Check if Input Empty 
    if(!fTitle.value || !fDescription.value) {
        return Swal.fire({
            icon : `info`, 
            title : `Please Fill All Inputs`, 
            toast : true, 
            timer : 1500, 
            position : `bottom-right`, 
            showConfirmButton : false  
        })
    }

    // Get location from localStorage instead of doing getCurrentPosition
    const locationData = localStorage.getItem('location');
    if(locationData) {
        const location = JSON.parse(locationData);
        const lat = location.lat;
        const lon = location.lon;

        const title = fTitle.value; 
        const description = fDescription.value; 

        // Create New Note 
        const newNote = new noteClass(lat,lon,title,description,new Date());

        // Generate Note Card 
        generateNoteCard(newNote);  
        
        // Local Storage 
        const notes = JSON.parse(localStorage.getItem('notes')) || []; 
        
        notes.push(newNote); 

        localStorage.setItem('notes', JSON.stringify(notes)); 

        // Update Note Counter 
        noteCounter.textContent = noteContainer.querySelectorAll('.note-card').length;  

        // Check SeeAll Button 
        checkSeeAllBtn(); 

        // Check Note Empty Message
        checkNoteEmptyMessage(); 

        // Clear input fields
        document.querySelector('form').reset(); 

        // Success message
        Swal.fire({ 
            icon : `success`, 
            title : `Adedd New Note!` , 
            toast : true, 
            timer : 1500, 
            position : `bottom-right`, 
            showConfirmButton : false  
        });
    }
});

seeAllBtn.addEventListener('click', (e) => {
    e.preventDefault(); 
    const notes = JSON.parse(localStorage.getItem('notes'));
    if(notes.length > 1) {
        const coords = notes.map(n => `${n.lat},${n.lon}`).join('/')
        const mapsUrl = `https://www.google.com/maps/dir/${coords}`;

        window.open(mapsUrl, '_blank'); 
    }   
})

// Create Load Location Data 
const loadLocationData = () => {
    const locationData = localStorage.getItem('location');
    if(locationData) {
        const location = JSON.parse(locationData); 
        generateLocationCard(location); 
    }
    checkLocationEmptyMessage(); 
}

// Create Load Note Data 
const loadNoteData = () => {
    const notesData = localStorage.getItem('notes'); 
    if(notesData) {
        const notes = JSON.parse(notesData);
        notes.forEach(data => {
            generateNoteCard(data); 
        });
    }
    noteCounter.textContent =  noteContainer.querySelectorAll('.note-card').length; 
    checkSeeAllBtn();  
    checkNoteEmptyMessage() 
}

// Create fSearch Event listener 
fSearch.addEventListener('input', (e)  => {
    const keyword = e.target.value.toLowerCase().trim(); 
    clearTimeout(debounceDelay); 
    debounceDelay = setTimeout(() => {     
        // If Keyword Empty 
        if(!keyword) {
          noteContainer.innerHTML = ``; 
          return loadNoteData(); 
        }   

        const notesData = localStorage.getItem('notes');
        if(notesData) {
            const notes =  JSON.parse(notesData);
            const filtered = notes.filter(card => card.title.toLowerCase().trim().startsWith(keyword))

            noteContainer.innerHTML =  ``; 

            // if Keywoard Exist
            if(filtered.length > 0) {
                noteContainer.classList.add('md:grid-cols-2', 'lg:grid-cols-3'); 

                filtered.forEach(filter => {
                    generateNoteCard(filter); 
                })
                noteCounter.textContent = noteContainer.querySelectorAll('.note-card').length; 
                return ; 
            }

            // if the keyword doesn't match
            if(filtered.length === 0){
                noteCounter.textContent = noteContainer.querySelectorAll('.note-card').length; 
                noteContainer.classList.remove('md:grid-cols-2','lg:grid-cols-3'); 
                return checkNotFoundMessage(keyword); 
            }
        }
    },500)
});

// Initiate Default 
loadLocationData(); 
loadNoteData(); 
