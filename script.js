document.addEventListener('DOMContentLoaded', () => {
    const mathInput = document.getElementById('mathInput');
    const calculateBtn = document.getElementById('calculateBtn');
    const resultValueDiv = document.getElementById('resultValue');
    const stepsContainer = document.getElementById('stepsContainer');
    const calcScreen = document.getElementById('calcScreen');
    const sendToAI = document.getElementById('sendToAI');
    
    let currentExpression = "";
    function updateScreen() {
        calcScreen.textContent = currentExpression === "" ? "0" : currentExpression;
    }
    
    const calcButtons = document.querySelectorAll('.calc-btn');
    calcButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            
            if (btn.dataset.num !== undefined) {
                currentExpression += btn.dataset.num;
                updateScreen();
            } 
            else if (btn.dataset.op !== undefined) {
                let op = btn.dataset.op;
                if (op === '÷') op = '/';
                if (op === '×') op = '*';
                currentExpression += op;
                updateScreen();
            }
            else if (btn.dataset.action === 'clear') {
                currentExpression = "";
                updateScreen();
            }
            else if (btn.dataset.action === 'back') {
                currentExpression = currentExpression.slice(0, -1);
                updateScreen();
            }
            else if (btn.dataset.action === 'sqrt') {
                if (currentExpression) {
                    currentExpression = `sqrt(${currentExpression})`;
                } else {
                    currentExpression = "sqrt(0)";
                }
                updateScreen();
            }
            else if (btn.dataset.action === 'equal') {
                if (currentExpression) {
                    calculateAndDisplay(currentExpression);
                }
            }
        });
    });
    
    sendToAI.addEventListener('click', () => {
        if (currentExpression) {
            mathInput.value = currentExpression;
            calculateAndDisplay(currentExpression);
        }
    });
    
    calculateBtn.addEventListener('click', () => {
        const expression = mathInput.value.trim();
        if (expression) {
            calculateAndDisplay(expression);
        } else {
            showError("Por favor, digite um cálculo válido.");
        }
    });
    
    mathInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            calculateAndDisplay(mathInput.value.trim());
        }
    });
    function calculateAndDisplay(expression) {
        if (!expression) return;
        resultValueDiv.textContent = "⟳";
        stepsContainer.innerHTML = '<i class="fas fa-spinner fa-pulse"></i> Processando...';
        setTimeout(() => {
            try {
                const result = evaluateMathExpression(expression);
                resultValueDiv.textContent = result.value;
                const steps = generateSteps(expression, result);
                stepsContainer.innerHTML = steps;
                mathInput.value = expression;
                currentExpression = expression;
                updateScreen();
                
            } catch (error) {
                showError(error.message);
            }
        }, 0);
    }
    function evaluateMathExpression(expr) {
        let processedExpr = expr.trim();
        processedExpr = processedExpr.replace(/×/g, '*');
        processedExpr = processedExpr.replace(/÷/g, '/');
        processedExpr = processedExpr.replace(/\^/g, '**');
        processedExpr = processedExpr.replace(/sqrt\(/g, 'Math.sqrt(');
        processedExpr = processedExpr.replace(/raiz\(/g, 'Math.sqrt(');
        const validPattern = /^[0-9+\-*/%().,sqrtMath\s**]+$/i;
        if (!validPattern.test(processedExpr)) {
            throw new Error("Use apenas números e operadores +, -, *, /, %, ^, sqrt()");
        }
        
        try {
            const evaluate = new Function('return (' + processedExpr + ')');
            let result = evaluate();
            if (typeof result === 'number') {
                result = parseFloat(result.toFixed(10));
                if (isNaN(result) || !isFinite(result)) {
                    throw new Error("Resultado inválido");
                }
            }
            
            return {
                value: result,
                raw: processedExpr
            };
        } catch (error) {
            throw new Error("Expressão inválida. Exemplo: 2+2*3, 10/2, 5^2, sqrt(16)");
        }
    }
    function generateSteps(expression, result) {
        const steps = [];
        
        steps.push(`📝 Analisando: ${expression}`);
        if (expression.includes('+')) steps.push(`➕ Operação de adição detectada`);
        if (expression.includes('-') && !expression.includes('--')) steps.push(`➖ Operação de subtração detectada`);
        if (expression.includes('*') || expression.includes('×')) steps.push(`✖️ Operação de multiplicação detectada`);
        if (expression.includes('/') || expression.includes('÷')) steps.push(`➗ Operação de divisão detectada`);
        if (expression.includes('^')) steps.push(`🔺 Potência detectada`);
        if (expression.includes('sqrt') || expression.includes('raiz')) steps.push(`√ Raiz quadrada detectada`);
        if (expression.includes('%')) steps.push(`% Porcentagem detectada`);
        
        steps.push(`⚙️ Aplicando regras de precedência matemática`);
        steps.push(`✅ Resultado final: ${result.value}`);
        return steps.map(step => `<div style="margin: 6px 0;"><i class="fas fa-caret-right" style="color: #0ff; margin-right: 8px;"></i>${step}</div>`).join('');
    }
    
    function showError(message) {
        resultValueDiv.textContent = "❌ Erro";
        stepsContainer.innerHTML = `<div style="color: #ff8888;">
            <i class="fas fa-exclamation-triangle"></i> ${message}
            <div style="margin-top: 8px; font-size: 0.8rem;">Exemplos válidos:<br>
            • 2 + 3 * 4<br>
            • (10 - 5) / 2<br>
            • 2^3 + 5<br>
            • sqrt(16) + 10
            </div>
        </div>`;
    }
    window.quickCalculate = function(expr) {
        try {
            return evaluateMathExpression(expr).value;
        } catch(e) {
            return null;
        }
    };
    console.log("MathAI carregado com sucesso - Versão otimizada");
});