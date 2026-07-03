const dns = require("dns");

dns.setServers(["8.8.8.8", "1.1.1.1"]);

console.log("Using DNS servers:", dns.getServers());

dns.resolveSrv("_mongodb._tcp.cluster0.jpttrqn.mongodb.net", (err, records) => {
  if (err) {
    console.error(err);
  } else {
    console.log(records);
  }
});