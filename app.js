const express = require('express');
const router = require('./router');

const PORT = 3000;
const app = express();

app.use(express.static('public'));
    
app.use('/api', router);

app.use((req, res) => {
  res.status(404).json({ erro: 'Rota não encontrada' });
});

app.use((erro, req, res, next) => {
  console.error(erro);
  res.status(erro.status || 500).json({ erro: erro.message || 'Erro interno do servidor' });
});

app.listen(PORT, () => {
    console.log(`Servidor rodando na porta ${PORT}`);
})
