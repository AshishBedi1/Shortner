const mongoose = require('mongoose');

async function connectTOMongoDB(url) {
    return mongoose.connect(url, {
        family: 4,
        autoSelectFamily: false,
        serverSelectionTimeoutMS: 30000,
    });
}

module.exports = {
    connectTOMongoDB,
};
