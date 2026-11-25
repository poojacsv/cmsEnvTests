/**
 * The eCourt application nodes behind the load balancers, by virtual machine name.
 * `loginUrl` is the node's own address, so a check reaches that node and not the load balancer.
 *
 * The node scope is still to be confirmed; add the remaining nodes here once it is.
 */
const nodes = {
  MCVECAPPPRDCMS1: { loginUrl: 'http://10.99.167.68/ecourt/login.jsp' },
  MCVECAPPSTGCMS1: { loginUrl: 'http://10.99.167.73:8080/ecourt/login.jsp' }
};

/** The node named by NODE_NAME (default MCVECAPPPRDCMS1); NODE_URL overrides its address. */
function getNode(name = process.env.NODE_NAME || 'MCVECAPPPRDCMS1') {
  const node = nodes[name];

  if (!node && !process.env.NODE_URL) {
    throw new Error(`Unknown node "${name}". Known nodes: ${Object.keys(nodes).join(', ')}`);
  }

  return { name, loginUrl: process.env.NODE_URL || node.loginUrl };
}

module.exports = { nodes, getNode };
