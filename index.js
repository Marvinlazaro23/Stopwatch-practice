const display = document.querySelector('.container__stopwatch');
const startBtn = document.querySelector('.start');
const lapBtn = document.querySelector('.lap');
const resetBtn = document.querySelector('.reset');
const themeSwitch = document.querySelector(".theme-switch");
const lapsList = document.querySelector('.laps--list');
const fastestLapDisplay = document.querySelector(".fastest-lap");
const slowestLapDisplay = document.querySelector(".slowest-lap");
const averageLapDisplay = document.querySelector(".average-lap");

let timer = null;
let startTime = 0;
let elapsedTime = 0;
let isRunning = false;
let clickCount = 0;
let lapStartTime = 0;
let laps = [];

// Theme Managment
function setTheme(isDark) {
    document.body.setAttribute('data-theme', isDark ? 'dark' : 'light');
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
}

// Check for saved theme preference
const savedTheme = localStorage.getItem('theme');
if (savedTheme) {
    themeSwitch.checked = savedTheme === 'dark';
    setTheme(savedTheme === 'dark');
} else {
    //Default to system preference
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    themeSwitch.checked = prefersDark;
    setTheme(prefersDark);
}

themeSwitch.addEventListener('change', function() {
    setTheme(this.checked);
})

startBtn.addEventListener("click", ()=> {
    clickCount++;

    if (clickCount === 1) {
        if (!isRunning) {
            startTime = Date.now() - elapsedTime;
            lapStartTime = Date.now() - (elapsedTime - lapStartTime);
            timer = setInterval(update, 10);
            isRunning = true;
            startBtn.innerHTML = `<i class="fa-solid fa-pause"></i> Pause`;
            lapBtn.disabled = false;
        }
    }

    if (clickCount === 2) {
        if (isRunning) {
            clearInterval(timer);
            elapsedTime = Date.now() - startTime;
            isRunning = false;
            startBtn.innerHTML = `<i class="fa-solid fa-play"></i> Resume`;
        }

        clickCount = 0;
    }
})

function update() {
    const currentTime = Date.now();
    elapsedTime = currentTime - startTime;

    let hours = Math.floor(elapsedTime / (1000 * 60 * 60));
    let minutes = Math.floor(elapsedTime / (1000 * 60) % 60);
    let seconds = Math.floor(elapsedTime / 1000 % 60);
    let milliseconds = Math.floor(elapsedTime % 1000 / 10);

    hours = String(hours).padStart(2, "0");
    minutes = String(minutes).padStart(2, "0");
    seconds = String(seconds).padStart(2, "0");
    milliseconds = String(milliseconds).padStart(2, "0");

    display.textContent = `${hours}:${minutes}:${seconds}:${milliseconds}`;
}

resetBtn.addEventListener("click", () =>{
    clearInterval(timer);
    startTime = 0;
    elapsedTime = 0;
    isRunning = false;
    lapStartTime = 0;
    laps = [];
    display.textContent = "00:00:00:00";

    startBtn.innerHTML = `<i class="fa-solid fa-play"></i> Start`;
    lapBtn.disabled = true;

    updateLapsList();
    updateLapStats();
})

function recordLap() {
    if (!isRunning) return;

    const currenTime = Date.now();
    const lapTime = currenTime - lapStartTime;
    console.log(lapTime);
    lapStartTime = currenTime;
    console.log(lapStartTime);

    const lapObj = {
        number: laps.length + 1,
        time: lapTime,
        totalTime: elapsedTime
    }

    laps.unshift(lapObj);
    updateLapsList();
    updateLapStats();
}

function updateLapsList() {
    if (laps.length === 0) {
        lapsList.innerHTML = `
            <div class="empty--state">
                <i class="fas fa-flag"></i>
                <p>Your lap times will appear here</p>
            </div>
        `;
        return;
    }

    let fastestLap = Math.min(...laps.map(lap => lap.time));
    let slowestLap = Math.max(...laps.map(lap => lap.time));

    lapsList.innerHTML = laps.map(lap => {
        const lapTimeFormatted = formatTime(lap.time);
        const totalTimeFormatted = formatTime(lap.totalTime);

        let difference = '';
        if (lap.number > 1) {
            const prevLap = laps.find(l => l.number === lap.number - 1);
            if (prevLap) {
                const diff = lap.time - prevLap.time;
                const absDiff = Math.abs(diff);
                const diffFormatted = formatTime(absDiff);
                difference = diff >= 0 ? `+${diffFormatted}` : `-${diffFormatted}`;
            }
        }

        const isFastest = lap.time === fastestLap;
        const isSlowest = lap.time === slowestLap;

        return `
            <div class="lap--item ${isFastest ? 'fastest' : ''} ${isSlowest ? 'slowest' : ''}">
                <span class="lap--number">Lap ${lap.number}</span>
                <span class="lap--time">${lapTimeFormatted}</span>
                <span class="lap--difference">${difference}</span>
            </div>
        `;
    }).join('');
}

function updateLapStats() {
    if (laps.length === 0) {
        fastestLapDisplay.textContent = '--:--:--.--';
        slowestLapDisplay.textContent = '--:--:--.--';
        averageLapDisplay.textContent = '--:--:--.--';
        return;
    }

    const lapTimes = laps.map(lap => lap.time);
    const fastest = Math.min(...lapTimes);
    const slowest = Math.max(...lapTimes);
    const average = lapTimes.reduce((sum, time) => sum + time, 0) / lapTimes.length;

    fastestLapDisplay.textContent = formatTime(fastest);
    slowestLapDisplay.textContent = formatTime(slowest);
    averageLapDisplay.textContent = formatTime(average);
}

function formatTime(milliseconds) {
    const totalSeconds = Math.floor(milliseconds / 1000);
    const totalMinutes = Math.floor(totalSeconds / 60);
    const totalHours = Math.floor(totalMinutes / 60);

    const ms = Math.floor((milliseconds % 1000));
    const sec = totalSeconds % 60;
    const min = totalMinutes % 60;
    const hrs = totalHours % 24;

    return `${hrs.toString().padStart(2, '0')}:${min.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}.${ms.toString().padStart(2, '0')}`;
}

lapBtn.addEventListener('click', recordLap);