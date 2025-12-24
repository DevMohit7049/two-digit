
        let headerNumbers = [];
        let rowNumbers = [];
        const NUM_COLS = 10;
        const NUM_ROWS = 10;

        function generateRandomNumber(min = 10, max = 99) {
            return Math.floor(Math.random() * (max - min + 1)) + min;
        }

        function generateNewProblems() {
            // Generate header row numbers (10 numbers)
            headerNumbers = Array.from({ length: NUM_COLS }, () => generateRandomNumber(10, 99));
            
            // Generate row numbers (10 numbers)
            rowNumbers = Array.from({ length: NUM_ROWS }, () => generateRandomNumber(10, 99));

            // Update header cells
            for (let i = 0; i < NUM_COLS; i++) {
                document.getElementById(`col-${i}`).textContent = headerNumbers[i];
            }

            // Clear and regenerate table
            const tableBody = document.getElementById('tableBody');
            tableBody.innerHTML = '';

            for (let row = 0; row < NUM_ROWS; row++) {
                const tr = document.createElement('tr');
                
                // First cell - row number
                const rowCell = document.createElement('td');
                rowCell.className = 'row-label';
                rowCell.textContent = rowNumbers[row];
                tr.appendChild(rowCell);

                // Answer cells
                for (let col = 0; col < NUM_COLS; col++) {
                    const td = document.createElement('td');
                    const input = document.createElement('input');
                    input.type = 'number';
                    input.className = 'answer-input';
                    input.id = `cell-${row}-${col}`;
                    input.placeholder = '?';
                    input.dataset.correct = headerNumbers[col] + rowNumbers[row];
                    
                    td.appendChild(input);
                    tr.appendChild(td);
                }

                tableBody.appendChild(tr);
            }

            // Reset stats
            resetStats();
        }

        function checkAnswers() {
            let correct = 0;
            let incorrect = 0;

            for (let row = 0; row < NUM_ROWS; row++) {
                for (let col = 0; col < NUM_COLS; col++) {
                    const input = document.getElementById(`cell-${row}-${col}`);
                    const correctAnswer = parseInt(input.dataset.correct);
                    const userAnswer = input.value.trim();

                    if (userAnswer === '') {
                        input.classList.remove('correct', 'incorrect');
                    } else if (parseInt(userAnswer) === correctAnswer) {
                        input.classList.add('correct');
                        input.classList.remove('incorrect');
                        correct++;
                    } else {
                        input.classList.add('incorrect');
                        input.classList.remove('correct');
                        incorrect++;
                    }
                }
            }

            updateStats(correct, incorrect);
        }

        function resetStats() {
            document.getElementById('correctCount').textContent = '0';
            document.getElementById('incorrectCount').textContent = '0';
            document.getElementById('totalCount').textContent = '0';
            document.getElementById('accuracyPercent').textContent = '0%';
        }

        function updateStats(correct, incorrect) {
            const total = correct + incorrect;
            const accuracy = total > 0 ? Math.round((correct / total) * 100) : 0;

            document.getElementById('correctCount').textContent = correct;
            document.getElementById('incorrectCount').textContent = incorrect;
            document.getElementById('totalCount').textContent = total;
            document.getElementById('accuracyPercent').textContent = accuracy + '%';
        }

        // Initialize on page load
        generateNewProblems();

        // Load history from localStorage
        loadHistory();

        // Chart.js CDN - Add this at the top if not present
        const script = document.createElement('script');
        script.src = 'https://cdn.jsdelivr.net/npm/chart.js';
        document.head.appendChild(script);

        function saveResult() {
            const correct = parseInt(document.getElementById('correctCount').textContent);
            const incorrect = parseInt(document.getElementById('incorrectCount').textContent);
            const total = parseInt(document.getElementById('totalCount').textContent);
            const accuracy = document.getElementById('accuracyPercent').textContent;

            if (total === 0) {
                alert('⚠️ Please check answers first before saving!');
                return;
            }

            const result = {
                date: new Date().toLocaleString('en-IN'),
                correct: correct,
                incorrect: incorrect,
                total: total,
                accuracy: parseInt(accuracy),
                timestamp: Date.now()
            };

            let history = JSON.parse(localStorage.getItem('practiceHistory')) || [];
            history.push(result);
            localStorage.setItem('practiceHistory', JSON.stringify(history));

            alert('✅ Result saved successfully!');
            loadHistory();
        }

        function loadHistory() {
            const history = JSON.parse(localStorage.getItem('practiceHistory')) || [];
            const historyBody = document.getElementById('historyBody');
            historyBody.innerHTML = '';

            if (history.length === 0) {
                historyBody.innerHTML = '<tr><td colspan="6" class="empty-message">No practice history yet. Start practicing and save your results!</td></tr>';
                return;
            }

            history.reverse().forEach((item, index) => {
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td>${item.date}</td>
                    <td><span style="color: #4caf50; font-weight: bold;">${item.correct}</span></td>
                    <td><span style="color: #f44336; font-weight: bold;">${item.incorrect}</span></td>
                    <td>${item.total}</td>
                    <td><span style="color: #667eea; font-weight: bold;">${item.accuracy}%</span></td>
                    <td><button class="delete-btn" onclick="deleteResult(${item.timestamp})">Delete</button></td>
                `;
                historyBody.appendChild(row);
            });

            updateProgressChart();
        }

        function deleteResult(timestamp) {
            if (confirm('Are you sure you want to delete this result?')) {
                let history = JSON.parse(localStorage.getItem('practiceHistory')) || [];
                history = history.filter(item => item.timestamp !== timestamp);
                localStorage.setItem('practiceHistory', JSON.stringify(history));
                loadHistory();
                alert('✅ Result deleted successfully!');
            }
        }

        function clearAllHistory() {
            if (confirm('⚠️ Are you sure you want to delete ALL results? This cannot be undone!')) {
                localStorage.removeItem('practiceHistory');
                loadHistory();
                alert('✅ All history cleared!');
            }
        }

        function toggleHistory() {
            const panel = document.getElementById('historyPanel');
            if (panel.style.display === 'none') {
                panel.style.display = 'block';
                loadHistory();
            } else {
                panel.style.display = 'none';
            }
        }

        function switchTab(tabName) {
            // Hide all tabs
            document.querySelectorAll('.tab-content').forEach(tab => {
                tab.classList.remove('active');
            });
            document.querySelectorAll('.tab-btn').forEach(btn => {
                btn.classList.remove('active');
            });

            // Show selected tab
            document.getElementById(tabName + 'Tab').classList.add('active');
            event.target.classList.add('active');

            if (tabName === 'chart') {
                setTimeout(updateProgressChart, 100);
            }
        }

        function updateProgressChart() {
            const canvas = document.getElementById('progressChart');
            if (!canvas) return;

            const history = JSON.parse(localStorage.getItem('practiceHistory')) || [];
            if (history.length === 0) {
                canvas.parentElement.innerHTML = '<div class="empty-message">No data to display. Practice and save results to see your progress!</div>';
                return;
            }

            // Limit to last 10 results for chart clarity
            const recentHistory = history.slice(-10);

            const ctx = canvas.getContext('2d');
            
            // Destroy existing chart if any
            if (window.practiceChart) {
                window.practiceChart.destroy();
            }

            window.practiceChart = new Chart(ctx, {
                type: 'line',
                data: {
                    labels: recentHistory.map((item, index) => `Result ${history.length - 10 + index + 1}`),
                    datasets: [
                        {
                            label: 'Accuracy %',
                            data: recentHistory.map(item => item.accuracy),
                            borderColor: '#667eea',
                            backgroundColor: 'rgba(102, 126, 234, 0.1)',
                            borderWidth: 3,
                            fill: true,
                            tension: 0.4,
                            pointBackgroundColor: '#667eea',
                            pointBorderColor: '#fff',
                            pointBorderWidth: 2,
                            pointRadius: 6,
                            pointHoverRadius: 8
                        },
                        {
                            label: 'Correct Answers',
                            data: recentHistory.map(item => item.correct),
                            borderColor: '#4caf50',
                            backgroundColor: 'rgba(76, 175, 80, 0.1)',
                            borderWidth: 2,
                            tension: 0.4,
                            pointBackgroundColor: '#4caf50',
                            pointBorderColor: '#fff',
                            pointBorderWidth: 2,
                            pointRadius: 5,
                            yAxisID: 'y1'
                        }
                    ]
                },
                options: {
                    responsive: true,
                    plugins: {
                        legend: {
                            display: true,
                            position: 'top',
                            labels: {
                                font: { size: 14, weight: 'bold' },
                                padding: 15,
                                usePointStyle: true
                            }
                        },
                        title: {
                            display: true,
                            text: 'Your Progress Over Time (Last 10 Results)',
                            font: { size: 16, weight: 'bold' },
                            padding: 20
                        }
                    },
                    scales: {
                        y: {
                            type: 'linear',
                            display: true,
                            position: 'left',
                            title: {
                                display: true,
                                text: 'Accuracy (%)',
                                font: { weight: 'bold' }
                            },
                            min: 0,
                            max: 100
                        },
                        y1: {
                            type: 'linear',
                            display: true,
                            position: 'right',
                            title: {
                                display: true,
                                text: 'Correct Answers',
                                font: { weight: 'bold' }
                            },
                            grid: {
                                drawOnChartArea: false
                            }
                        }
                    }
                }
            });
        }
 