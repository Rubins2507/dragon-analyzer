let history = [];
let wins = 0;
let ties = 0;
let losses = 0;
let totalTracked = 0;
let currentPrediction = '';
const PREDICTION_DELAY_MS = 2500;

document.addEventListener('DOMContentLoaded', () => {
    updateUI();
    document.getElementById('predictBtn').addEventListener('click', generatePrediction);
});

function addHistory(result) {
    if (history.length >= 20) {
        history.shift(); // Keep only last 20 throws to avoid overflowing ui
    }
    
    // We let trackResult handle the win/lose calculation if it comes from the tracker buttons. 
    // This function only handles appending to history mechanically.
    
    history.push(result);
    updateUI();
    
    // Auto reset prediction ball ONLY if no active prediction is waiting to be tracked
    if (currentPrediction === '') {
        resetOracleBall();
    }
}

function updateUI() {
    const track = document.getElementById('historyTrack');
    track.innerHTML = '';
    
    let dragonCount = 0;
    let tigerCount = 0;
    let tieCount = 0;

    // Render dots
    history.forEach(res => {
        const dot = document.createElement('div');
        dot.className = `history-dot dot-${res.toLowerCase()}`;
        dot.innerText = res.charAt(0);
        track.appendChild(dot);
        
        if (res === 'Dragon') dragonCount++;
        else if (res === 'Tiger') tigerCount++;
        else if (res === 'Tie') tieCount++;
    });

    // Update stats and trend meter
    const total = history.length;
    if (total > 0) {
        let dPercent = Math.round((dragonCount / total) * 100);
        let tPercent = Math.round((tigerCount / total) * 100);
        let tiePercent = Math.round((tieCount / total) * 100);
        
        document.getElementById('statDragon').innerText = dPercent;
        document.getElementById('statTiger').innerText = tPercent;
        
        document.getElementById('trendDragon').style.width = `${dPercent}%`;
        document.getElementById('trendTiger').style.width = `${tPercent}%`;
        document.getElementById('trendTie').style.width = `${tiePercent}%`;
        
        document.getElementById('predictBtn').disabled = false;
        document.getElementById('predictBtn').innerText = "🔥 PREDICT NEXT SHOWDOWN 🔥";
    } else {
        document.getElementById('statDragon').innerText = '0';
        document.getElementById('statTiger').innerText = '0';
        document.getElementById('predictBtn').disabled = true;
    }
}

function resetApp() {
    history = [];
    wins = 0;
    ties = 0;
    losses = 0;
    totalTracked = 0;
    currentPrediction = '';
    updateTrackerUI();
    updateUI();
    
    // Reset trend meter
    document.getElementById('trendDragon').style.width = `50%`;
    document.getElementById('trendTiger').style.width = `50%`;
    document.getElementById('trendTie').style.width = `0%`;
    
    resetOracleBall();
}

function updateTrackerUI() {
    document.getElementById('winCount').innerText = wins;
    document.getElementById('tieTrackerCount').innerText = ties;
    document.getElementById('loseCount').innerText = losses;
    document.getElementById('trackerMessage').innerText = `${totalTracked} / 10 Checked`;
    document.getElementById('trackerMessage').style.color = 'var(--text-secondary)';
    
    // Disable tracking buttons automatically
    const trackBtns = document.querySelectorAll('.track-btn');
    if (trackBtns.length > 0) trackBtns.forEach(b => b.disabled = true);
}

function trackResult(resultType) {
    if (totalTracked >= 10 || !currentPrediction) return;

    let actualResult = '';

    if (resultType === 'win') {
        wins++;
        actualResult = currentPrediction;
    } else if (resultType === 'tie') {
        ties++;
        actualResult = 'Tie';
    } else if (resultType === 'lose') {
        losses++;
        actualResult = currentPrediction === 'Dragon' ? 'Tiger' : 'Dragon';
    }
    
    // Reset prediction state *before* adding history so history adding resets UI
    currentPrediction = '';
    
    // Update history track automatically
    addHistory(actualResult);
    
    totalTracked++;
    document.getElementById('winCount').innerText = wins;
    document.getElementById('tieTrackerCount').innerText = ties;
    document.getElementById('loseCount').innerText = losses;
    document.getElementById('trackerMessage').innerText = `${totalTracked} / 10 Checked`;
    
    const trackBtns = document.querySelectorAll('.track-btn');
    trackBtns.forEach(b => b.disabled = true);

    if (totalTracked === 10) {
        // Tie is considered a wash, so accuracy ignores it or treats as neutral. Standard accuracy formula:
        const validGames = wins + losses; 
        let acc = validGames > 0 ? Math.round((wins / validGames) * 100) : 0;
        document.getElementById('trackerMessage').innerText = `Set Complete! Accuracy: ${acc}% (Ties Excluded)`;
        document.getElementById('trackerMessage').style.color = acc >= 50 ? '#33cc33' : '#ff3333';
    }
}

function resetOracleBall() {
    const ball = document.getElementById('oracleBall');
    const text = document.getElementById('predictionResult');
    const details = document.getElementById('predictionDetails');
    
    ball.className = 'oracle-ball';
    text.innerText = 'WAITING...';
    text.style.color = '#fff';
    details.innerHTML = '';
    details.style.opacity = '0';
}

function generatePrediction() {
    const btn = document.getElementById('predictBtn');
    const ball = document.getElementById('oracleBall');
    const text = document.getElementById('predictionResult');
    const details = document.getElementById('predictionDetails');
    
    // Disable btn during animation
    btn.disabled = true;
    btn.innerText = "ANALYZING PATTERNS...";
    
    // Reset ball styles
    ball.className = 'oracle-ball analyzing';
    details.style.opacity = '0';
    
    // Flashing text animation
    let flashInterval = setInterval(() => {
        const options = ['DRAGON', 'TIGER', 'TIE'];
        const randomOpt = options[Math.floor(Math.random() * options.length)];
        text.innerText = randomOpt;
        if(randomOpt === 'DRAGON') text.style.color = 'var(--dragon-color)';
        if(randomOpt === 'TIGER') text.style.color = 'var(--tiger-color)';
        if(randomOpt === 'TIE') text.style.color = 'var(--tie-color)';
    }, 100);

    setTimeout(() => {
        clearInterval(flashInterval);
        
        // --- PREDICTION LOGIC ENGINE ---
        const algoResult = calculateAdvancedAlgorithm(history);
        currentPrediction = algoResult.prediction;
        
        text.innerText = currentPrediction.toUpperCase();
        ball.className = 'oracle-ball'; // remove analyzing pulse
        
        // Final styling based on result
        if (currentPrediction === 'Dragon') {
            ball.classList.add('dragon-glow');
            text.style.color = 'var(--dragon-color)';
        } else if (currentPrediction === 'Tiger') {
            ball.classList.add('tiger-glow');
            text.style.color = 'var(--tiger-color)';
        } else {
            ball.classList.add('tie-glow');
            text.style.color = 'var(--tie-color)';
        }
        
        // Show confidence details
        details.innerHTML = `CONFIDENCE: <span style="color:#fff">${algoResult.confidence}%</span><br/>[ ${algoResult.reason} ]`;
        details.style.opacity = '1';
        
        btn.disabled = false;
        btn.innerText = "🔥 PREDICT NEXT SHOWDOWN 🔥";
        
        // Enable tracking buttons only if under 10 sets
        if (totalTracked < 10) {
            const trackBtns = document.querySelectorAll('.track-btn');
            trackBtns.forEach(b => b.disabled = false);
            document.getElementById('trackerMessage').style.color = 'var(--text-secondary)';
        }
        
    }, PREDICTION_DELAY_MS);
}

// Advanced pattern matching
function calculateAdvancedAlgorithm(hist) {
    if (hist.length < 3) {
        return { prediction: Math.random() > 0.5 ? 'Dragon' : 'Tiger', confidence: 50, reason: 'Not Enough Data' };
    }
    
    // Filter out ties for structural pattern reading
    const cleanHist = hist.filter(h => h !== 'Tie');
    
    if (cleanHist.length < 3) {
        return { prediction: Math.random() > 0.5 ? 'Dragon' : 'Tiger', confidence: 50, reason: 'Analyzing...' };
    }

    const len = cleanHist.length;
    const last = cleanHist[len - 1];
    const prev1 = cleanHist[len - 2];
    const prev2 = cleanHist[len - 3];
    const prev3 = len > 3 ? cleanHist[len - 4] : null;
    const prev4 = len > 4 ? cleanHist[len - 5] : null;

    // RULE 1: Long Streak (Follow the trend, don't play against it)
    if (last === prev1 && prev1 === prev2 && prev2 === prev3) {
        return { prediction: last, confidence: 85, reason: 'Following Hot Streak' };
    }

    // RULE 2: Single Alternating Ping-Pong (D-T-D-T)
    if (last !== prev1 && prev1 !== prev2 && prev2 !== prev3 && prev3 !== null) {
        const nextTarget = last === 'Dragon' ? 'Tiger' : 'Dragon';
        return { prediction: nextTarget, confidence: 80, reason: 'Ping-Pong Pattern Detect' };
    }

    // RULE 3: Double Alternating (D-D-T-T-D-D)
    if (len >= 4 && last === prev1 && prev2 === prev3 && last !== prev2) {
        // We have X-X-Y-Y. Now expect X-X again.
        const nextTarget = last === 'Dragon' ? 'Tiger' : 'Dragon';
        return { prediction: nextTarget, confidence: 75, reason: 'Double Pattern Break' };
    }

    // RULE 4: Two and Cut (D-D-T-D-D-T) -> if we see D-D, expect T
    if (last === prev1 && prev1 !== prev2) {
        const odds = Math.random();
        // 60% chance it cuts after 2, 40% chance it becomes a streak 3
        if (odds < 0.6) {
             return { prediction: last === 'Dragon' ? 'Tiger' : 'Dragon', confidence: 65, reason: 'Two-and-Cut Anticipated' };
        } else {
             return { prediction: last, confidence: 60, reason: 'Streak Building' };
        }
    }

    // RULE 5: Statistical Weighting (Last 10 results dominance)
    let dCount = 0, tCount = 0;
    const recent = cleanHist.slice(-10);
    recent.forEach(r => { if(r === 'Dragon') dCount++; else tCount++; });
    
    if (dCount > tCount + 2) {
        return { prediction: 'Dragon', confidence: 60, reason: 'Volume Dominance Base' };
    } else if (tCount > dCount + 2) {
        return { prediction: 'Tiger', confidence: 60, reason: 'Volume Dominance Base' };
    }
    
    // Default Fallback
    const rndPred = Math.random() > 0.5 ? 'Dragon' : 'Tiger';
    return { prediction: rndPred, confidence: 55, reason: 'Standard Probability' };
}
