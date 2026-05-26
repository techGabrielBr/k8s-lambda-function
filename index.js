exports.handler = async (event) => {
    for (const record of event.Records) {
      const json = record.body;
  
      console.log("Mensagem recebida:", json);
  
      let parsed;
  
      try {
        parsed = JSON.parse(json);
      } catch (err) {
        console.log("JSON inválido:", err);
        continue;
      }
  
      const type = detectType(json);
  
      if (type === "user-created-event") {
        const message = parsed?.Message;
  
        if (message) {
          console.log("================================");
          console.log("📧 Enviando email de boas-vindas");
          console.log("Usuário:", message.Email);
          console.log("Id:", message.Id);
          console.log("================================");
        }
      }
  
      if (type === "payment-processed-event") {
        const message = parsed?.Message;
  
        if (message) {
          console.log("================================");
  
          if (message.Status === "Approved") {
            console.log("📧 Email - Pagamento aprovado!");
          } else {
            console.log("📧 Email - Pagamento recusado!");
          }
  
          console.log("================================");
        }
      }
    }
  
    return {
      statusCode: 200,
    };
  };
  
  function detectType(json) {
    if (json.includes("UserCreated")) return "user-created-event";
    if (json.includes("PaymentProcessed")) return "payment-processed-event";
    return null;
  }