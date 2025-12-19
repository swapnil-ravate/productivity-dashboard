function openFeatures() {
    var allElems = document.querySelectorAll('.elem')
    var fullElemPage = document.querySelectorAll('.fullElem')
    var fullElemPageBackBtn = document.querySelectorAll('.fullElem .back')

    allElems.forEach(function (elem) {
        elem.addEventListener('click', function () {
            fullElemPage[elem.id].style.display = 'block'
        })
    })

    fullElemPageBackBtn.forEach(function (back) {
        back.addEventListener('click', function () {
            fullElemPage[back.id].style.display = 'none'
        })
    })
}

openFeatures()


function todoList() {

    var currentTask = []

    // Error handling for localStorage retrieval
    try {
        if (localStorage.getItem('currentTask')) {
            const storedData = localStorage.getItem('currentTask')
            currentTask = JSON.parse(storedData)

            // Validate data structure
            if (!Array.isArray(currentTask)) {
                console.error('Invalid task data format, resetting...')
                currentTask = []
            }
        }
    } catch (error) {
        console.error('Error loading tasks from localStorage:', error)
        currentTask = []
    }



    function renderTask() {

        var allTask = document.querySelector('.allTask')

        var sum = ''

        currentTask.forEach(function (elem, idx) {
            // Escape HTML to prevent XSS
            const escapedTask = String(elem.task).replace(/</g, '&lt;').replace(/>/g, '&gt;')
            sum = sum + `<div class="task">
        <h5>${escapedTask} <span class=${elem.imp}>imp</span></h5>
        <button id=${idx}>Mark as Completed</button>
        </div>`
        })

        allTask.innerHTML = sum

        // Error handling for localStorage save
        try {
            localStorage.setItem('currentTask', JSON.stringify(currentTask))
        } catch (error) {
            console.error('Error saving tasks to localStorage:', error)
            if (error.name === 'QuotaExceededError') {
                alert('Storage quota exceeded. Please delete some tasks.')
            }
        }

        document.querySelectorAll('.task button').forEach(function (btn) {
            btn.addEventListener('click', function () {
                currentTask.splice(btn.id, 1)
                renderTask()
            })


        })
    }
    renderTask()

    let form = document.querySelector('.addTask form')
    let taskInput = document.querySelector('.addTask form #task-input')
    let taskDetailsInput = document.querySelector('.addTask form textarea')
    let taskCheckbox = document.querySelector('.addTask form #check')

    form.addEventListener('submit', function (e) {
        e.preventDefault()

        // Input validation
        if (!taskInput.value.trim()) {
            alert('Please enter a task name')
            return
        }

        if (taskInput.value.trim().length > 200) {
            alert('Task name is too long (max 200 characters)')
            return
        }

        currentTask.push(
            {
                task: taskInput.value.trim(),
                details: taskDetailsInput.value.trim(),
                imp: taskCheckbox.checked
            }
        )
        renderTask()

        taskCheckbox.checked = false
        taskInput.value = ''
        taskDetailsInput.value = ''
    })




}

todoList()


function dailyPlanner() {
    var dayPlanner = document.querySelector('.day-planner')

    var dayPlanData = {}

    // Error handling for localStorage retrieval
    try {
        const storedData = localStorage.getItem('dayPlanData')
        if (storedData) {
            dayPlanData = JSON.parse(storedData)

            // Validate data is an object
            if (typeof dayPlanData !== 'object' || dayPlanData === null) {
                console.error('Invalid day plan data format, resetting...')
                dayPlanData = {}
            }
        }
    } catch (error) {
        console.error('Error loading day plan from localStorage:', error)
        dayPlanData = {}
    }

    var hours = Array.from({ length: 18 }, (_, idx) => `${6 + idx}:00 - ${7 + idx}:00`)



    var wholeDaySum = ''
    hours.forEach(function (elem, idx) {

        var savedData = dayPlanData[idx] || ''

        wholeDaySum = wholeDaySum + `<div class="day-planner-time">
    <p>${elem}</p>
    <input id="${idx}" type="text" placeholder="..." value="${savedData}">
</div>`
    })

    dayPlanner.innerHTML = wholeDaySum


    var dayPlannerInput = document.querySelectorAll('.day-planner input')

    dayPlannerInput.forEach(function (elem) {
        elem.addEventListener('input', function () {
            dayPlanData[elem.id] = elem.value

            // Error handling for localStorage save
            try {
                localStorage.setItem('dayPlanData', JSON.stringify(dayPlanData))
            } catch (error) {
                console.error('Error saving day plan to localStorage:', error)
                if (error.name === 'QuotaExceededError') {
                    alert('Storage quota exceeded. Please shorten your entries.')
                }
            }
        })
    })
}

dailyPlanner()


function motivationalQuote() {
    var motivationQuoteContent = document.querySelector('.motivation-2 h1')
    var motivationAuthor = document.querySelector('.motivation-3 h2')

    // Fallback quotes in case API fails
    const fallbackQuotes = [
        { content: "The only way to do great work is to love what you do.", author: "Steve Jobs" },
        { content: "Success is not final, failure is not fatal: it is the courage to continue that counts.", author: "Winston Churchill" },
        { content: "Believe you can and you're halfway there.", author: "Theodore Roosevelt" },
        { content: "The future belongs to those who believe in the beauty of their dreams.", author: "Eleanor Roosevelt" }
    ]

    async function fetchQuote() {
        try {
            const response = await fetch('https://api.quotable.io/random', {
                signal: AbortSignal.timeout(5000) // 5 second timeout
            })

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`)
            }

            const data = await response.json()

            if (data.content && data.author) {
                motivationQuoteContent.innerHTML = data.content
                motivationAuthor.innerHTML = data.author
            } else {
                throw new Error('Invalid data format from API')
            }
        } catch (error) {
            console.error('Error fetching quote:', error)

            // Use fallback quote
            const randomQuote = fallbackQuotes[Math.floor(Math.random() * fallbackQuotes.length)]
            motivationQuoteContent.innerHTML = randomQuote.content
            motivationAuthor.innerHTML = randomQuote.author
        }
    }

    fetchQuote()
}

motivationalQuote()


function pomodoroTimer() {


    let timer = document.querySelector('.pomo-timer h1')
    var startBtn = document.querySelector('.pomo-timer .start-timer')
    var pauseBtn = document.querySelector('.pomo-timer .pause-timer')
    var resetBtn = document.querySelector('.pomo-timer .reset-timer')
    var session = document.querySelector('.pomodoro-fullpage .session')
    var isWorkSession = true

    let totalSeconds = 25 * 60
    let timerInterval = null

    function updateTimer() {
        let minutes = Math.floor(totalSeconds / 60)
        let seconds = totalSeconds % 60

        timer.innerHTML = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
    }

    function startTimer() {
        clearInterval(timerInterval)

        if (isWorkSession) {

            timerInterval = setInterval(function () {
                if (totalSeconds > 0) {
                    totalSeconds--
                    updateTimer()
                } else {
                    isWorkSession = false
                    clearInterval(timerInterval)
                    timer.innerHTML = '05:00'
                    session.innerHTML = 'Take a Break'
                    session.style.backgroundColor = 'var(--blue)'
                    totalSeconds = 5 * 60
                }
            }, 1000)
        } else {


            timerInterval = setInterval(function () {
                if (totalSeconds > 0) {
                    totalSeconds--
                    updateTimer()
                } else {
                    isWorkSession = true
                    clearInterval(timerInterval)
                    timer.innerHTML = '25:00'
                    session.innerHTML = 'Work Session'
                    session.style.backgroundColor = 'var(--green)'
                    totalSeconds = 25 * 60
                }
            }, 1000)
        }

    }

    function pauseTimer() {
        clearInterval(timerInterval)
    }
    function resetTimer() {
        totalSeconds = 25 * 60
        clearInterval(timerInterval)
        updateTimer()

    }
    startBtn.addEventListener('click', startTimer)
    pauseBtn.addEventListener('click', pauseTimer)
    resetBtn.addEventListener('click', resetTimer)



}

pomodoroTimer()



function weatherFunctionality() {

    // Using FREE Open-Meteo API (no API key required!)
    // Pune coordinates: 18.5204° N, 73.8567° E
    const latitude = 18.5204
    const longitude = 73.8567

    var header1Time = document.querySelector('.header1 h1')
    var header1Date = document.querySelector('.header1 h2')
    var header2Temp = document.querySelector('.header2 h2')
    var header2Condition = document.querySelector('.header2 h4')
    var precipitation = document.querySelector('.header2 .precipitation')
    var humidity = document.querySelector('.header2 .humidity')
    var wind = document.querySelector('.header2 .wind')

    async function weatherAPICall() {
        try {
            // Open-Meteo API - FREE, no API key needed!
            const response = await fetch(
                `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m&timezone=Asia%2FKolkata`,
                { signal: AbortSignal.timeout(8000) }
            )

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`)
            }

            const data = await response.json()

            if (data && data.current) {
                const current = data.current

                // Temperature
                header2Temp.innerHTML = `${Math.round(current.temperature_2m)}°C`

                // Weather condition based on WMO code
                const weatherCondition = getWeatherDescription(current.weather_code, current.is_day)
                header2Condition.innerHTML = weatherCondition

                // Wind speed
                wind.innerHTML = `Wind: ${Math.round(current.wind_speed_10m)} km/h`

                // Humidity
                humidity.innerHTML = `Humidity: ${current.relative_humidity_2m}%`

                // Feels like temperature
                precipitation.innerHTML = `Feels like: ${Math.round(current.apparent_temperature)}°C`

            } else {
                throw new Error('Invalid weather data received')
            }
        } catch (error) {
            console.error('Error fetching weather data:', error)
            header2Temp.innerHTML = '--°C'
            header2Condition.innerHTML = 'Weather Unavailable'
            wind.innerHTML = 'Wind: --'
            humidity.innerHTML = 'Humidity: --'
            precipitation.innerHTML = 'Feels like: --'
        }
    }

    // Convert WMO weather codes to descriptions
    function getWeatherDescription(code, isDay) {
        const weatherCodes = {
            0: 'Clear',
            1: 'Mainly Clear',
            2: 'Partly Cloudy',
            3: 'Overcast',
            45: 'Foggy',
            48: 'Fog',
            51: 'Light Drizzle',
            53: 'Drizzle',
            55: 'Heavy Drizzle',
            61: 'Light Rain',
            63: 'Moderate Rain',
            65: 'Heavy Rain',
            71: 'Light Snow',
            73: 'Snow',
            75: 'Heavy Snow',
            77: 'Snow Grains',
            80: 'Light Showers',
            81: 'Showers',
            82: 'Heavy Showers',
            85: 'Light Snow Showers',
            86: 'Snow Showers',
            95: 'Thunderstorm',
            96: 'Thunderstorm with Hail',
            99: 'Heavy Thunderstorm'
        }
        return weatherCodes[code] || 'Unknown'
    }

    weatherAPICall()


    function timeDate() {
        const totalDaysOfWeek = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

        const monthNames = [
            "January", "February", "March", "April", "May", "June",
            "July", "August", "September", "October", "November", "December"
        ];
        var date = new Date()
        var dayOfWeek = totalDaysOfWeek[date.getDay()]
        var hours = date.getHours()
        var minutes = date.getMinutes()
        var seconds = date.getSeconds()
        var tarik = date.getDate()
        var month = monthNames[date.getMonth()]
        var year = date.getFullYear()

        header1Date.innerHTML = `${tarik} ${month}, ${year}`

        if (hours > 12) {
            header1Time.innerHTML = `${dayOfWeek}, ${String(hours - 12).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')} PM`
        } else if (hours === 12) {
            header1Time.innerHTML = `${dayOfWeek}, ${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')} PM`
        } else if (hours === 0) {
            header1Time.innerHTML = `${dayOfWeek}, 12:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')} AM`
        } else {
            header1Time.innerHTML = `${dayOfWeek}, ${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')} AM`
        }
    }

    setInterval(() => {
        timeDate()
    }, 1000);

}

weatherFunctionality()


function changeTheme() {

    var theme = document.querySelector('.theme')
    var themeText = document.querySelector('.theme h4')
    var rootElement = document.documentElement

    // Check saved theme
    var savedTheme = localStorage.getItem('theme')
    var isDarkTheme = savedTheme !== 'light'

    // Apply saved theme on load
    if (!isDarkTheme) {
        rootElement.style.setProperty('--bg-primary', '#ffffff')
        rootElement.style.setProperty('--bg-secondary', '#f5f5f5')
        rootElement.style.setProperty('--bg-card', '#fafafa')
        rootElement.style.setProperty('--text-primary', '#000000')
        rootElement.style.setProperty('--text-secondary', '#666666')
        rootElement.style.setProperty('--accent', '#000000')
        rootElement.style.setProperty('--accent-dim', 'rgba(0, 0, 0, 0.1)')
        rootElement.style.setProperty('--border', 'rgba(0, 0, 0, 0.15)')
        rootElement.style.setProperty('--shadow', 'rgba(0, 0, 0, 0.1)')
        themeText.innerHTML = 'Dark Mode'
    }

    theme.addEventListener('click', function () {

        if (isDarkTheme) {
            // Switch to Light Theme
            rootElement.style.setProperty('--bg-primary', '#ffffff')
            rootElement.style.setProperty('--bg-secondary', '#f5f5f5')
            rootElement.style.setProperty('--bg-card', '#fafafa')
            rootElement.style.setProperty('--text-primary', '#000000')
            rootElement.style.setProperty('--text-secondary', '#666666')
            rootElement.style.setProperty('--accent', '#000000')
            rootElement.style.setProperty('--accent-dim', 'rgba(0, 0, 0, 0.1)')
            rootElement.style.setProperty('--border', 'rgba(0, 0, 0, 0.15)')
            rootElement.style.setProperty('--shadow', 'rgba(0, 0, 0, 0.1)')
            themeText.innerHTML = 'Dark Mode'
            localStorage.setItem('theme', 'light')
            isDarkTheme = false
        } else {
            // Switch to Dark Theme
            rootElement.style.setProperty('--bg-primary', '#000000')
            rootElement.style.setProperty('--bg-secondary', '#1a1a1a')
            rootElement.style.setProperty('--bg-card', '#0d0d0d')
            rootElement.style.setProperty('--text-primary', '#ffffff')
            rootElement.style.setProperty('--text-secondary', '#cccccc')
            rootElement.style.setProperty('--accent', '#ffffff')
            rootElement.style.setProperty('--accent-dim', 'rgba(255, 255, 255, 0.1)')
            rootElement.style.setProperty('--border', 'rgba(255, 255, 255, 0.15)')
            rootElement.style.setProperty('--shadow', 'rgba(0, 0, 0, 0.3)')
            themeText.innerHTML = 'Light Mode'
            localStorage.setItem('theme', 'dark')
            isDarkTheme = true
        }

    })


}

changeTheme()


function dailyGoals() {
    var allGoalsContainer = document.querySelector('.all-goals')
    var goalForm = document.querySelector('#goal-form')
    var goalInput = document.querySelector('#goal-input')

    var currentGoals = []

    // Error handling for localStorage retrieval
    try {
        if (localStorage.getItem('dailyGoals')) {
            const storedData = localStorage.getItem('dailyGoals')
            currentGoals = JSON.parse(storedData)

            // Validate data structure
            if (!Array.isArray(currentGoals)) {
                console.error('Invalid goals data format, resetting...')
                currentGoals = []
            }
        }
    } catch (error) {
        console.error('Error loading goals from localStorage:', error)
        currentGoals = []
    }

    function renderGoals() {
        var goalsHTML = ''

        currentGoals.forEach(function (goal, idx) {
            const completedClass = goal.completed ? 'completed' : ''
            const checkedAttr = goal.completed ? 'checked' : ''
            const escapedGoal = String(goal.text).replace(/</g, '&lt;').replace(/>/g, '&gt;')

            goalsHTML += `<div class="goal-item ${completedClass}">
                <div class="goal-text">
                    <input type="checkbox" id="goal-${idx}" ${checkedAttr} data-index="${idx}">
                    <label for="goal-${idx}">${escapedGoal}</label>
                </div>
                <button data-index="${idx}">Delete</button>
            </div>`
        })

        allGoalsContainer.innerHTML = goalsHTML

        // Error handling for localStorage save
        try {
            localStorage.setItem('dailyGoals', JSON.stringify(currentGoals))
        } catch (error) {
            console.error('Error saving goals to localStorage:', error)
            if (error.name === 'QuotaExceededError') {
                alert('Storage quota exceeded. Please delete some goals.')
            }
        }

        // Add event listeners for checkboxes
        document.querySelectorAll('.goal-item input[type="checkbox"]').forEach(function (checkbox) {
            checkbox.addEventListener('change', function () {
                const index = parseInt(checkbox.getAttribute('data-index'))
                currentGoals[index].completed = checkbox.checked
                renderGoals()
            })
        })

        // Add event listeners for delete buttons
        document.querySelectorAll('.goal-item button').forEach(function (btn) {
            btn.addEventListener('click', function () {
                const index = parseInt(btn.getAttribute('data-index'))
                currentGoals.splice(index, 1)
                renderGoals()
            })
        })
    }

    renderGoals()

    goalForm.addEventListener('submit', function (e) {
        e.preventDefault()

        // Input validation
        if (!goalInput.value.trim()) {
            alert('Please enter a goal')
            return
        }

        if (goalInput.value.trim().length > 200) {
            alert('Goal is too long (max 200 characters)')
            return
        }

        currentGoals.push({
            text: goalInput.value.trim(),
            completed: false
        })

        renderGoals()
        goalInput.value = ''
    })
}

dailyGoals()


// Scroll Effects for Navigation
function addScrollEffects() {
    const nav = document.querySelector('nav');

    window.addEventListener('scroll', function () {
        if (window.scrollY > 50) {
            nav.classList.add('scrolled');
        } else {
            nav.classList.remove('scrolled');
        }
    });
}

addScrollEffects();


// Enhanced Theme Toggle with Persistence - Removed (handled in changeTheme)


// Intersection Observer for Card Animations (already handled by CSS)
// Optional: Add celebration effects for completed tasks
function addCelebrationEffects() {
    // This can be expanded for confetti or other effects in the future
    document.addEventListener('click', function (e) {
        if (e.target.classList.contains('goal-item') ||
            e.target.closest('.goal-item')) {
            // Add subtle pulse effect
            const item = e.target.closest('.goal-item') || e.target;
            item.style.animation = 'pulse 0.3s ease';
            setTimeout(() => {
                item.style.animation = '';
            }, 300);
        }
    });
}

addCelebrationEffects();