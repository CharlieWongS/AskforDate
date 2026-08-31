// app.js

// ⚠️ 請填入你的 Formspree Endpoint（步驟見下文）
const FORMSPREE_ENDPOINT = "https://formspree.io/f/xppzqdre";

let userSelection = {
    timeSlot: '',
    timeText: '',
    selectedActivity: '',
    foodPreference: ''
};

document.addEventListener('DOMContentLoaded', () => {
    
    // ==================== 1. 加強版逃跑按鈕 logic ====================
    const btnNo = document.getElementById('btn-no');
    
    function escapeButton() {
        // 設定最少位移距離為 180px，最大位移為 350px，確保絕對按不到
        const minDistance = 100;
        const maxDistance = 200;

        let x = (Math.random() - 0.5) * maxDistance * 2;
        let y = (Math.random() - 0.5) * maxDistance * 2;

        // 確保移動向量大於最少距離
        if (Math.abs(x) < minDistance) x = x < 0 ? -minDistance : minDistance;
        if (Math.abs(y) < minDistance) y = y < 0 ? -minDistance : minDistance;
        
        btnNo.style.transform = `translate(${x}px, ${y}px)`;
        btnNo.style.transition = 'transform 0.15s cubic-bezier(0.2, 0.8, 0.2, 1)';
    }

    btnNo.addEventListener('mouseover', escapeButton);
    btnNo.addEventListener('touchstart', (e) => {
        e.preventDefault();
        escapeButton();
    });

    // ==================== 2. 頁面切換 logic ====================
    const btnYes = document.getElementById('btn-yes');
    const page1 = document.getElementById('page1');
    const page2 = document.getElementById('page2');
    const page3 = document.getElementById('page3');
    const page4 = document.getElementById('page4');

    btnYes.addEventListener('click', () => switchPage(page1, page2));

    // ==================== 3. 時段選擇 ====================
    const timeOptions = document.querySelectorAll('.time-option');
    
    timeOptions.forEach(button => {
        button.addEventListener('click', (e) => {
            const timeSlot = e.target.getAttribute('data-time');
            userSelection.timeSlot = timeSlot;
            userSelection.timeText = e.target.innerText;

            renderActivities(timeSlot);
            switchPage(page2, page3);
        });
    });

    // ==================== 4. 確認並顯示結算畫面 + 發送 Email ====================
    const btnConfirm = document.getElementById('btn-confirm');
    const foodInput = document.getElementById('food-preference');

    btnConfirm.addEventListener('click', () => {
        userSelection.foodPreference = foodInput.value.trim() || '冇特別要求，你決定～';

        // 1. 渲染 Page 4 結算資料
        renderSummary();

        // 2. 切換到 Page 4 結算畫面
        switchPage(page3, page4);

        // 3. 後台自動發送 Email 到你的郵箱
        sendEmailNotification(userSelection);
    });
});

// 切換頁面輔助函式
function switchPage(fromPage, toPage) {
    fromPage.classList.remove('active');
    fromPage.classList.add('hidden');
    
    setTimeout(() => {
        toPage.classList.remove('hidden');
        toPage.classList.add('active');
    }, 300);
}

// 動態渲染活動至 Page 3
// 動態渲染所有活動供她選擇
function renderActivities(timeSlot) {
    const activityContainer = document.getElementById('activity-list');
    const list = activitiesData[timeSlot] || activitiesData['evening'];
    
    activityContainer.innerHTML = '';
    
    list.forEach((activity, index) => {
        const card = document.createElement('div');
        // 預設選中第一個選項
        card.className = `activity-option-card ${index === 0 ? 'selected' : ''}`;
        if (index === 0) userSelection.selectedActivity = activity.title;

        card.innerHTML = `
            <span class="tag">${activity.tag}</span>
            <h2>${activity.title}</h2>
            <p>${activity.desc}</p>
        `;

        // 點擊卡片即可切換選擇
        card.addEventListener('click', () => {
            document.querySelectorAll('.activity-option-card').forEach(c => c.classList.remove('selected'));
            card.classList.add('selected');
            userSelection.selectedActivity = activity.title;
        });

        activityContainer.appendChild(card);
    });
}



// 動態渲染 Page 4 結算卡片
function renderSummary() {
    const summaryContainer = document.getElementById('summary-details');
    summaryContainer.innerHTML = `
        <div class="summary-item"><strong>🗓️ 時間：</strong> ${userSelection.timeText}</div>
        <div class="summary-item"><strong>💡 行程：</strong> ${userSelection.selectedActivity}</div>
        <div class="summary-item"><strong>🍽️ 備註：</strong> ${userSelection.foodPreference}</div>
    `;
}

// 自動寄信函式 (Formspree API)
function sendEmailNotification(data) {
    fetch(FORMSPREE_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            message: "你的約會網站收到了新的回覆！",
            time: data.timeText,
            activity: data.selectedActivity,
            food_preference: data.foodPreference
        })
    }).catch(err => console.log("Email 送出結果：", err));
}