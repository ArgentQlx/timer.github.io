class Timer {
    constructor() {
        this.sethoursMain = document.getElementById('hours');
        this.setminsMain = document.getElementById('mins');
        this.setsecMain = document.getElementById('secs');
        this.setBtn = document.getElementById('set');
        this.stopBtn = document.getElementById('stopbtn');
        this.sound = new Audio('ringtone.mp3');
        this.timerStartSound = new Audio('timerStartSound.mp3');
        this.saveTimes = document.getElementById('savetime');
        this.clearBtn = document.getElementById('clrbtnfirst');
        this.clearBtnAll = document.getElementById('clrbtnall');
        this.hourTimer = document.getElementById('h');
        this.minTimer = document.getElementById('m');
        this.secTimer = document.getElementById('s');
        this.isActive = false;
        const workerCode = `
        let timerId;
        let remainingTime = 0;

        self.onmessage = function(e) {
            const {command, hours, minutes, seconds} = e.data;
            if (command === 'start') {
                clearInterval(timerId);
                remainingTime = 3600 * hours + 60 * minutes + seconds;
                timerId = setInterval(() => {
                    remainingTime--;
                    if (remainingTime <= 0) {
                        clearInterval(timerId);
                        self.postMessage({type: 'finished'});
                    } else {
                        const h = Math.floor(remainingTime / 3600);
                        const m = Math.floor((remainingTime % 3600) / 60);
                        const s = Math.floor(remainingTime % 60);
                        self.postMessage({ type: 'tick', h, m, s });
                    };
                }, 1000);
            };
            if (command === 'stop') {
                clearInterval(timerId);
            };
        };
        `;
        const blob = new Blob([workerCode], {type: 'application/javascript'});
        this.worker = new Worker(URL.createObjectURL(blob));
        this.initWorker();
        this.initEvents();
        this.loadData();
        this.saveData();
    };
    initWorker() {
        this.worker.onmessage = (e) => {
            if (e.data.type === 'tick') {
                this.hourTimer.textContent = String(e.data.h).padStart(2, '0');
                this.minTimer.textContent = String(e.data.m).padStart(2, '0');
                this.secTimer.textContent = String(e.data.s).padStart(2, '0');
            } else if (e.data.type === 'finished') {
                this.sound.play();
                this.handleFinish();
            };
        };
    };
    initEvents() {
        this.setBtn.addEventListener('click', () => this.start());
        this.stopBtn.addEventListener('click', () => this.stop());
        this.sethoursMain.addEventListener('input', () => this.autochange());
        this.setminsMain.addEventListener('input', () => this.autochange());
        this.setsecMain.addEventListener('input', () => this.autochange());
        this.clearBtn.addEventListener('click', () => this.clrfrst());
        this.clearBtnAll.addEventListener('click', () => this.clrall());
    };

    saveData() {
        const save = Array.from(this.saveTimes.children).map(li => li.textContent);
        localStorage.setItem('time', JSON.stringify(save));
    };

    loadData() {
        const savedata = JSON.parse(localStorage.getItem('time')) || [];
        savedata.forEach(text => {
            const li = document.createElement('li');
            li.textContent = text;
            this.saveTimes.appendChild(li);
            li.addEventListener('click', () => {
                let nums = li.textContent.split(':').map(num => Number(num));
                this.sethoursMain.value = nums[0];
                this.setminsMain.value = nums[1];
                this.setsecMain.value = nums[2];
                this.saveTimes.removeChild(li);
                this.saveData();
        });
        });
    };
    handleFinish() {
        this.sound.play();
        this.isActive = false;
        this.hourTimer.textContent = '00';
        this.minTimer.textContent = '00';
        this.secTimer.textContent = '00';
    };

    start() {
        if (this.isActive) {console.log('busy'); return};
        let h = parseInt(this.sethoursMain.value) || 0;
        let m = parseInt(this.setminsMain.value) || 0;
        let s = parseInt(this.setsecMain.value) || 0;
        if (h === 0 && m === 0 && s === 0) {return};
        this.isActive = true;
        this.stopBtn.disabled = false;
        this.stopBtn.classList.replace('stopbtn1', 'test');
        this.sethoursMain.value = '';
        this.setminsMain.value = '';
        this.setsecMain.value = '';
        this.hourTimer.textContent = String(h).padStart(2, '0');
        this.minTimer.textContent = String(m).padStart(2, '0');
        this.secTimer.textContent = String(s).padStart(2, '0');
        this.saving(h, m, s);
        this.worker.postMessage({
            command: 'start',
            hours: h,
            minutes: m,
            seconds: s
        });
    };
    stop() {
        this.stopBtn.classList.replace('test', 'stopbtn1')

        this.worker.postMessage({command: 'stop'});
        this.sound.pause();
        this.sound.currentTime = 0;
        this.timerStartSound.pause();
        this.timerStartSound.currentTime = 0;
        this.stopBtn.disabled = true;
        this.isActive = false;
        this.hourTimer.textContent = '00';
        this.minTimer.textContent = '00';
        this.secTimer.textContent = '00';
        console.log('Timer stopped');
    };
    autochange() {
        let hours = parseInt(this.sethoursMain.value) || 0;
        let mins = parseInt(this.setminsMain.value) || 0;
        let sec = parseInt(this.setsecMain.value) || 0;
        if (sec === 60) {
            sec = 0;
            mins++;
        };
        if (mins === 60) {
            if (hours <= 9) {
                mins = 0;
                hours++;
            };
        };
        if (hours === 10) {mins = 0; sec = 0};
        this.sethoursMain.value = hours;
        this.setminsMain.value = mins;
        this.setsecMain.value = sec;
    };
    saving(h, m, s) {
        this.timerStartSound.play();
        const li = document.createElement('li');
        li.textContent = String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
        this.saveTimes.appendChild(li);
        li.addEventListener('click', () => {
            let nums = li.textContent.split(':').map(num => Number(num));
            this.sethoursMain.value = nums[0];
            this.setminsMain.value = nums[1];
            this.setsecMain.value = nums[2];
            this.saveTimes.removeChild(li);
            this.saveData();
        });
        this.saveData();
    };
    clrfrst() {
        if (!this.saveTimes.firstChild) {return};
        this.saveTimes.removeChild(this.saveTimes.firstChild);
        this.saveData();
    };
    clrall() {
        if (!this.saveTimes.firstChild) {return};
        this.saveTimes.innerHTML = '';
        this.saveData();
    };
};

document.addEventListener('DOMContentLoaded', () => {
    const myTimer = new Timer();
});
