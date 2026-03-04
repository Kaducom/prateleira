const dns = require('dns');

dns.setServers(['8.8.8.8']);

dns.resolveSrv('_mongodb._tcp.prateleira.ie6fcs9.mongodb.net', (err, addresses) => {
  if (err) {
    console.error('Erro:', err);
  } else {
    console.log('Funcionou:', addresses);
  }
});
