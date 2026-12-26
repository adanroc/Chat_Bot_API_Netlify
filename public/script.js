// Get Deepseek API
// https://www.youtube.com/redirect?event=video_description&redir_token=QUFFLUhqbWUtYU5SZUtEWXdkNFhTLXpCYTlwbUw5dFpIUXxBQ3Jtc0tua1RENmRndUxabHYxcDJfVDJZa0dmYkRmSVhJaHlWM3ZRQUJBSU5QUlo1djVDZ2o2QzRZNFJtc1ZLY3JlWGtVVTJIa19LQUpHSTU5UkZWMXJsZ28tekNwaFdVQ3VxNzByeXZxQ2g0MnpSVjNqV05mdw&q=https%3A%2F%2Fopenrouter.ai%2Fdeepseek%2Fdeepseek-r1-distill-llama-70b%3Afree&v=o20nq174OkQ

// Sample code and API for R1 Distill Llama 70B (free)

// const API_KEY = 'DIGITE_SUA_CHAVE_API_AQUI';
// const API_KEY_DEEP_SEEK_OFICIAL = '';
// const API_KEY_OPEN_ROUTER_DEEP_SEEK = '';

// const API_URL = null
// const MODEL = null

const DEBOUNCE_TIME = 500; // 500 ms
// const REQUEST_TIMEOUT = 60000; // 60s

const content = document.getElementById('content');
const chatInput = document.getElementById('chatInput');
const sendButton = document.getElementById('sendButton');

let isAnswerLoading = false;
let answerSectionId = 0;

let idTimeOutSendMessage

// old
// sendButton.addEventListener('click', () => handleSendMessage());
// chatInput.addEventListener('keypress', event => {
//     if(event.key === 'Enter'){
//         handleSendMessage();
//     }
// })

sendButton.addEventListener('click', event => {
    event.preventDefault()

    if (isAnswerLoading) return
    
    clearTimeout(idTimeOutSendMessage)
    idTimeOutSendMessage = setTimeout(handleSendMessage, DEBOUNCE_TIME)
});

chatInput.addEventListener('keydown', event => {    
    if(event.key === 'Enter') {
        event.preventDefault()

        if (isAnswerLoading || event.repeat) return

        clearTimeout(idTimeOutSendMessage)
        idTimeOutSendMessage = setTimeout(handleSendMessage, DEBOUNCE_TIME)
    }
})



function handleSendMessage() {
    // Get the user input and remove leading/tariling space
    const question = chatInput.value.trim();

    // Prevent sending empty message
    if(question === '' || isAnswerLoading) return;

    // Disable UI send button
    sendButton.disabled = true
    sendButton.classList.add('send-button-nonactive');

    addQuestionSection(question);
    chatInput.value = ''; // Limpa o input

}

function getAnswer(question) {
            const fetchData = fetch(
                '/.netlify/functions/chat',
                {
                    method: 'POST',
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ question })
                }
            )        


            // Test
            // fetchData.then(response => response.json())
            //     .then(data => console.log(data.choices[0].message.content))  

            // Pega a resposta sem exibir o status da API (código original)
            fetchData.then(async response => {
                        const data = await response.json()

                        if (!response.ok || data.error) {
                            throw new Error(
                                data.error?.message|| response.status
                            )
                        }

                        return data
                    })
                    .then(data => { 
                        // Get response message
                        const resultData = data.choices?.[0]?.message?.content;

                        if (!resultData || !resultData.trim()) {
                            throw new Error('Resposta vazia')
                        }
                        // Mark as no Longer loading
                        isAnswerLoading = false;
                        addAnswerSection(resultData);
                    })
                    .catch(err => {
                        isAnswerLoading = false;
                        addAnswerSection(`Error: ${err.message}`);
                    })
                    .finally(() => {      
                        isAnswerLoading = false;                  
                        clearTimeout(idTimeOutSendMessage)
                        sendButton.disabled = false
                        scrollToBottom();
                        sendButton.classList.remove('send-button-nonactive');
                        chatInput.focus()
                    }
            )
}

    function addQuestionSection(message){
        isAnswerLoading = true;
        // Create section element
        const sectionElement = document.createElement('section');
        sectionElement.className = 'question-section';
        sectionElement.textContent = message;

        content.appendChild(sectionElement);
        // Add answer section after added question section
        addAnswerSection(message)
        scrollToBottom();
    }

    function addAnswerSection(message){
       if (isAnswerLoading) {
            // Increment answer section ID for tracking
            answerSectionId++;

            // Create and empty answer section with a Loading animation
            const sectionElement = document.createElement('section');
            sectionElement.className = 'answer-section';
            sectionElement.innerHTML = getLoadingSvg();
            sectionElement.id = answerSectionId;

            content.appendChild(sectionElement);
            getAnswer(message);
        } else {
            // Fill in the answer once it's received
            const answerSectionElement = document.getElementById(answerSectionId);
            answerSectionElement.textContent = message;
        }
    }

    function getLoadingSvg() {
        // https://www.svgbackgrounds.com/elements/animated-svg-preloaders/
        return`<svg style="height: 25px;" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><circle fill="#4F6BFE" stroke="#4F6BFE" stroke-width="15" r="15" cx="40" cy="65"><animate attributeName="cy" calcMode="spline" dur="2" values="65;135;65;" keySplines=".5 0 .5 1;.5 0 .5 1" repeatCount="indefinite" begin="-.4"></animate></circle><circle fill="#4F6BFE" stroke="#4F6BFE" stroke-width="15" r="15" cx="100" cy="65"><animate attributeName="cy" calcMode="spline" dur="2" values="65;135;65;" keySplines=".5 0 .5 1;.5 0 .5 1" repeatCount="indefinite" begin="-.2"></animate></circle><circle fill="#4F6BFE" stroke="#4F6BFE" stroke-width="15" r="15" cx="160" cy="65"><animate attributeName="cy" calcMode="spline" dur="2" values="65;135;65;" keySplines=".5 0 .5 1;.5 0 .5 1" repeatCount="indefinite" begin="0"></animate></circle></svg>`;
    }

    function scrollToBottom(){
        content.scrollTo({
            top: content.scrollHeight,
            behavior: 'smooth'
        });
    }      

   