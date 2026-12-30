'use strict';
const app = require('./src/app');
const PORT = process.env.PORT || 3001;
if (require.main === module) app.listen(PORT, () => console.log('Port ' + PORT));
module.exports = app;
