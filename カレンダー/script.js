let notified = {};
let colorList = JSON.parse(localStorage.getItem("colors")) || [
    "#ff9999",
    "#99ccff",
    "#99ff99",
    "#ffff99"
];
let schedules = JSON.parse(localStorage.getItem("schedules")) || {};
let selectedColor = "lightblue";
let editMode = false;
let editDate = null;
let editIndex = null;
let selectedDates = [];
let selectedDate = null;
let selectedCellDate = null;
let selectedIndex = null;
const calendar = document.getElementById("calendar");
const title = document.getElementById("title");

let today = new Date();
let year = today.getFullYear();
let month = today.getMonth();

function createCalendar(year, month){
    document.getElementById("yearInput").value = year;
    document.getElementById("monthInput").value = month + 1;

    title.innerHTML = year + "年 " + (month + 1) + "月";

    const firstDay = new Date(year, month, 1).getDay();
    const lastDate = new Date(year, month + 1, 0).getDate();
    const prevLastDate = new Date(year, month, 0).getDate();

    let table = "<table>";
    table += "<tr>";
    table += `
<tr>
    <th class="sun">日</th>
    <th>月</th>
    <th>火</th>
    <th>水</th>
    <th>木</th>
    <th>金</th>
    <th class="sat">土</th>
</tr>
`;
    table += "</tr><tr>";

    let dayCount = 0;

    
    for(let i = 0; i < firstDay; i++){
        let d = prevLastDate - firstDay + i + 1;
        table += "<td class='other'>" + d + "</td>";
        dayCount++;
    }

  
    for(let date = 1; date <= lastDate; date++){
            let key = year + "-" + (month+1) + "-" + date;

    let scheduleHTML = "";

    if(schedules[key]){
        schedules[key].forEach((s,i)=>{
    scheduleHTML += `
<div class='schedule' data-date='${key}' data-index='${i}' style='background:${s.color}; color:${getTextColor(s.color)}'>
   ${s.time} ${s.text}
    <span class="palette">
        <span class="colorBtn">🎨</span>
    </span>
</div>
`;

});

    }
    let day = new Date(year, month, date).getDay();

    
    if(
    date === today.getDate() &&
    month === today.getMonth() &&
    year === today.getFullYear()
){
    table += "<td class='today' data-date='"+key+"'>" + date + scheduleHTML + "</td>";
}else{
    table += "<td data-date='"+key+"'>" + date + scheduleHTML + "</td>";
}
        dayCount++;

        if(dayCount % 7 === 0){
            table += "</tr><tr>";
        }
    }

   
    let nextDate = 1;

    while(dayCount % 7 !== 0){
        table += "<td class='other'>" + nextDate + "</td>";
        nextDate++;
        dayCount++;
    }

    table += "</tr></table>";

    calendar.innerHTML = table;
}
function checkNotifications(){

    let now = new Date();

    for(let date in schedules){
        schedules[date].forEach(s=>{

            if(!s.time) return;

            let eventTime = new Date(date + " " + s.time);

            let diff = (eventTime - now) / 1000; 

          
            let id = date + s.time + s.text;


            if(diff > 0 && diff < 3600 && !notified[id + "_1h"]){
                alert("⏰ 1時間後: " + s.text);
                notified[id + "_1h"] = true;
            }

            if(diff > 86400 && diff < 86400 + 60 && !notified[id + "_1d"]){
                alert("📅 明日: " + s.text);
                notified[id + "_1d"] = true;
            }


        });
    }
}

function getTextColor(bgColor){

    let r, g, b;

    if(bgColor.startsWith("#")){
        r = parseInt(bgColor.substr(1,2),16);
        g = parseInt(bgColor.substr(3,2),16);
        b = parseInt(bgColor.substr(5,2),16);
    }else{
        
        return "white";
    }

   
    let brightness = (r*299 + g*587 + b*114) / 1000;

    return brightness > 128 ? "black" : "white";
}
function renderColors(){
    let modal = document.getElementById("colorModal");
    let html = `
<div style="text-align:right;">
    <button id="closeModal">❌</button>
</div>
<p> 色を選ぶ</p>
<div style='display:grid;grid-template-columns:repeat(4,40px);gap:10px;justify-content:center;'>
`;

    colorList.forEach((c,i)=>{
        html += `
        <div style="text-align:center;">
            <div class="colorChoice" data-color="${c}" 
                style="width:35px;height:35px;background:${c};border-radius:50%;cursor:pointer;margin:auto;">
            </div>
            <div class="deleteColor" data-index="${i}" style="font-size:10px;cursor:pointer;">❌</div>
        </div>
        `;
    });

    html += "</div>";
    html += `<br><input type="color" id="newColor"><button id="addColor">追加</button>`;

    modal.innerHTML = html;
    document.getElementById("closeModal").onclick = function(){
    modal.style.display = "none";
};





    document.querySelectorAll(".colorChoice").forEach(btn=>{
        btn.onclick = function(){
            let color = this.dataset.color;

            schedules[selectedDate][selectedIndex].color = color;

            localStorage.setItem("schedules", JSON.stringify(schedules));

            modal.style.display = "none";

            createCalendar(year, month);
        };
    });


    document.getElementById("addColor").onclick = function(){
        let newColor = document.getElementById("newColor").value;

        colorList.push(newColor);
        localStorage.setItem("colors", JSON.stringify(colorList));

        renderColors();
    };


    document.querySelectorAll(".deleteColor").forEach(btn=>{
        btn.onclick = function(){
            let index = this.dataset.index;

            colorList.splice(index,1);
            localStorage.setItem("colors", JSON.stringify(colorList));

            renderColors();
        };
    });
}



function prev(){
    month--;

    if(month < 0){
        month = 11;
        year--;
    }

    createCalendar(year, month);
}

function next(){
    month++;

    if(month > 11){
        month = 0;
        year++;
    }

    createCalendar(year, month);
}

createCalendar(year, month);
document.addEventListener("click", function(e){
let scheduleModal = document.getElementById("scheduleModal");
let colorModal = document.getElementById("colorModal");

if(
    scheduleModal.style.display === "block" ||
    colorModal.style.display === "block"
){
    if(
        !e.target.closest("#scheduleModal") &&
        !e.target.closest("#colorModal")
    ){
        return;
    }
}
    let colorBtn = e.target.closest(".colorBtn");

    if(colorBtn){

        let parent = colorBtn.closest(".schedule");

        selectedDate = parent.dataset.date;
        selectedIndex = parent.dataset.index;

        renderColors();

        document.getElementById("colorModal").style.display = "block";

        e.stopPropagation();
    }
    
    if(e.target.classList.contains("schedule")){

        let date = e.target.dataset.date;
        let index = e.target.dataset.index;

        if(confirm("この予定を削除しますか？")){

            schedules[date].splice(index,1);

            if(schedules[date].length === 0){
                delete schedules[date];
            }

            localStorage.setItem("schedules", JSON.stringify(schedules));

            createCalendar(year, month);
        }

        e.stopPropagation();
    }

    else if(e.target.tagName === "TD"){

    let date = e.target.dataset.date;

    if(!date) return;

    if(e.shiftKey){

        if(selectedDates.includes(date)){
            selectedDates = selectedDates.filter(d => d !== date);
            e.target.classList.remove("selectedDay");
        }else{
            selectedDates.push(date);
            e.target.classList.add("selectedDay");
        }

    }else{

        selectedDates = [date];
        selectedCellDate = date;

        document.getElementById("scheduleModal").style.display = "block";
    }
}

});
document.addEventListener("contextmenu", function(e){

    e.preventDefault();

    let schedule = e.target.closest(".schedule");

    if(schedule){

        editMode = true;

        editDate = schedule.dataset.date;
        editIndex = schedule.dataset.index;

        let data = schedules[editDate][editIndex];

        document.getElementById("scheduleText").value = data.text;
        document.getElementById("scheduleTime").value = data.time;

        document.getElementById("scheduleModal").style.display = "block";
    }

});
window.addEventListener("load", function(){

    document.getElementById("closeSchedule").onclick = function(){

    document.getElementById("scheduleModal").style.display = "none";

    document.getElementById("scheduleText").value = "";
    document.getElementById("scheduleTime").value = "";

    editMode = false;
};
document.getElementById("multiAdd").onclick = function(){

    if(selectedDates.length === 0){
        alert("日付を選択してください");
        return;
    }

    document.getElementById("scheduleModal").style.display = "block";
};

    document.querySelectorAll(".color").forEach(c=>{
        c.addEventListener("click", function(){

            document.querySelectorAll(".color").forEach(x=>{
                x.classList.remove("selected");
            });

            this.classList.add("selected");

            selectedColor = this.dataset.color;
        });
    });
    

    document.getElementById("saveSchedule").onclick = function(){
        document.getElementById("scheduleModal").style.display = "none";

    editMode = false;


    let text = document.getElementById("scheduleText").value;
    let time = document.getElementById("scheduleTime").value;

    if(!text || !time) return;

    let color = selectedColor || "lightblue";

    if(editMode){

        schedules[editDate][editIndex].text = text;
        schedules[editDate][editIndex].time = time;

        editMode = false;
    }
    else{

        if(!schedules[selectedCellDate]){
            schedules[selectedCellDate] = [];
        }

        let dates = selectedDates.length > 0
    ? selectedDates
    : [selectedCellDate];

dates.forEach(date => {

    if(!schedules[date]){
        schedules[date] = [];
    }

    schedules[date].push({
        text:text,
        time:time,
        color:color
    });

});
    }

    localStorage.setItem("schedules", JSON.stringify(schedules));
    selectedDates = [];

    createCalendar(year, month);

    document.getElementById("scheduleModal").style.display = "none";

    document.getElementById("scheduleText").value = "";
    document.getElementById("scheduleTime").value = "";
    };
});
setInterval(checkNotifications, 60000);
function jumpCalendar(){

    let y = Number(document.getElementById("yearInput").value);
    let m = Number(document.getElementById("monthInput").value);

    if(m < 1 || m > 12){
        alert("月は1～12で入力してください");
        return;
    }

    year = y;
    month = m - 1;

    createCalendar(year, month);
}
document.getElementById("yearInput").addEventListener("keydown", function(e){

    if(e.key === "Enter"){
        jumpCalendar();
    }

});

document.getElementById("monthInput").addEventListener("keydown", function(e){

    if(e.key === "Enter"){
        jumpCalendar();
    }

});




