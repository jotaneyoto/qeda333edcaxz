export default async function handler(req, res) {
  // Configurações de Permissão (CORS)
  res.setHeader('Access-Control-Allow-Credentials', true);
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,POST');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') return res.status(200).end();
  
  const SECRET_KEY = process.env.ABACASH_SECRET;
  if (!SECRET_KEY) return res.status(500).json({ error: "Chave não configurada no ambiente" });

  try {
    const { amount, buyerName } = req.body;

    // === APENAS CRIAR O PIX (Sem verificação de status no mesmo arquivo) ===
    const bodyToSend = {
        action: "create",
        product_id: "c66tx13c0",
        amount: Number(amount),
        customer: {
            name: buyerName || "Cliente"
        }
    };

    const response = await fetch("https://app.abacash.com/api/payment.php", {
        method: "POST",
        headers: { 
            "Content-Type": "application/json", 
            "Authorization": `Bearer ${SECRET_KEY}` 
        },
        body: JSON.stringify(bodyToSend)
    });

    const json = await response.json();
    
    // Mapeando a resposta
    const data = json.data || json;
    const code = data.qr_code || data.pix_code;
    const img = data.qr_image_url || data.qrcode_image;
    const pid = data.payment_id || data.id;

    if (code) {
        return res.status(200).json({
            qr_code_text: code,
            qrCodeUrl: img,
            payment_id: pid 
        });
    }
    
    return res.status(400).json({ error: "Erro ao criar PIX", detail: json });

  } catch (error) {
    return res.status(500).json({ error: "Erro interno no servidor", msg: error.message });
  }
}