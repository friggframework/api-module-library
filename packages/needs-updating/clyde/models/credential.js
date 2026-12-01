const {Credential: Parent} = require('@friggframework/core');
const mongoose = require('mongoose');

const schema = new mongoose.Schema({
    clientKey: {
        type: String,
        trim: true,
        unique: true,
    },
    secret: {
        type: String,
        trim: true,
        lhEncrypt: true,
    },
});

const name = 'ClydeCredential';
const Credential =
    Parent.discriminators?.[name] || Parent.discriminator(name, schema);
module.exports = {Credential};
