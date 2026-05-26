# Notifications Lambda

Sistema de notificações utilizando AWS Lambda + Amazon SQS rodando localmente com LocalStack.

A Lambda consome eventos de filas SQS e simula envio de emails para:

- criação de usuário
- processamento de pagamento

---

# Tecnologias

- Node.js 20
- AWS Lambda
- Amazon SQS
- LocalStack
- AWS CLI

---

# Estrutura

```text
.
├── index.js
├── package.json
└── function.zip
```

---

# Funcionamento

A Lambda escuta duas filas:

| Queue | Evento |
|---|---|
| `user-created-event` | Usuário criado |
| `payment-processed-event` | Pagamento processado |

---

# Fluxo

```text
Users API
    ↓
user-created-event
    ↓
Lambda
    ↓
Email de boas-vindas

Payment API
    ↓
payment-processed-event
    ↓
Lambda
    ↓
Email de pagamento aprovado/recusado
```

---

# Criando as filas SQS

```bash
aws --endpoint-url=http://localhost:4566 sqs create-queue --queue-name user-created-event

aws --endpoint-url=http://localhost:4566 sqs create-queue --queue-name payment-processed-event

aws --endpoint-url=http://localhost:4566 sqs create-queue --queue-name payment-processed-catalog
```

---

# Criando o ZIP da Lambda

```bash
zip function.zip index.js
```

---

# Criando a Lambda

```bash
aws --endpoint-url=http://localhost:4566 lambda create-function \
  --function-name notifications-function \
  --runtime nodejs20.x \
  --handler index.handler \
  --role arn:aws:iam::000000000000:role/lambda-role \
  --zip-file fileb://function.zip
```

---

# Associando filas à Lambda

## User Created

```bash
aws --endpoint-url=http://localhost:4566 lambda create-event-source-mapping \
  --function-name notifications-function \
  --event-source-arn arn:aws:sqs:us-east-1:000000000000:user-created-event
```

## Payment Processed

```bash
aws --endpoint-url=http://localhost:4566 lambda create-event-source-mapping \
  --function-name notifications-function \
  --event-source-arn arn:aws:sqs:us-east-1:000000000000:payment-processed-event
```

---

# Logs

Para visualizar logs no LocalStack:

```bash
docker logs localstack -f
```

---

# Exemplo de evento

## User Created

```json
{
  "MessageType": "UserCreatedEvent",
  "Message": {
    "Id": "5a9f6da5-9835-4bb9-8772-c2522e81da93",
    "Email": "user@email.com"
  }
}
```

---

## Payment Processed

```json
{
  "MessageType": "PaymentProcessedEvent",
  "Message": {
    "Status": "Approved",
    "GameId": "6b29fc40-ca47-1067-b31d-00dd010662dc",
    "Price": 90.0,
    "UserId": "5a9f6da5-9835-4bb9-8772-c2522e81da93"
  }
}
```

---

# Observações

O SQS funciona com modelo de competing consumers:

```text
1 mensagem = 1 consumidor efetivo
```

Por isso foi criada uma fila separada para o catálogo:

```text
payment-processed-catalog
```

e outra para notificações:

```text
payment-processed-event
```

Assim múltiplos serviços conseguem consumir o mesmo evento sem competir entre si.