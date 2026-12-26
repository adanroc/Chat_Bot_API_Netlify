

const handler = async (request) => {
    const method = request.method

    if (method !== 'POST') {
        return Response.json(
            { error: { message: 'Método não permitido' }}, 
            { status: 405 }
        )
    }

    try {
        const API_KEY_OPEN_ROUTER_DEEP_SEEK = process.env.OPEN_ROUTER_API_KEY

        if (!API_KEY_OPEN_ROUTER_DEEP_SEEK) {
            return Response.json(
                { error: { message: 'Chave da API não configurada' }},
                { status: 500 }               
            )
        }

        const { question } = await request.json()

        if (typeof question !== 'string' || !question.trim()) {
            return Response.json(
                { error: { message: 'Pergunta inválida' }},
                { status: 400 }
            )
        }

        // openrouter API        
        const response = await fetch(
            'https://openrouter.ai/api/v1/chat/completions', 
            {
                method: "POST",
                headers: {
                    "Authorization": `Bearer ${API_KEY_OPEN_ROUTER_DEEP_SEEK}`,
                    "HTTP-Referer": "http://localhost", // Optional. Site URL for rankings on openrouter.ai. (domínio do site)
                    "X-Title": "DeepSeek Chat App", // Optional. Site title for rankings on openrouter.ai.
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    // "model": "deepseek/deepseek-r1-distill-llama-70b:free",
                    "model": 'openrouter/free', // Gratuito (seleção automática de modelo)
                    "messages": [
                        {
                            "role": "user",
                            "content": question
                        }
                    ]
                })
            })

            const data = await response.json()

            if (!response.ok || data.error) {
                return Response.json(
                    { error: { message: `Erro na API (HTTP ${response.status}` }},
                    { status: response.ok ? 502 : response.status }
                )
            }

            return Response.json(data)

    } catch(err) {
        return Response.json(
            { error: { message: 'Erro ao processar requisição' }},
            { status: 500 }
        )
    }
}

export default handler 