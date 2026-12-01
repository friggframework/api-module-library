const chai = require('chai');
const TestUtils = require('../../../../test/utils/TestUtils');

const should = chai.should();
const ApiClass = require('../api.js');

describe('Clyde Api Class Tests', async () => {
    const api = new ApiClass({
        clientKey: process.env.CLYDE_TEST_CLIENT_KEY,
        secret: process.env.CLYDE_TEST_SECRET,
        backOff: [1, 3, 10],
    });
    before('Test Auth', async () => {
        const products = await api.listProducts();
        products.data.should.be.an('array');
    });

    describe('Products', async () => {
        let product_1, product_2;
        before(async () => {
        });

        after(async () => {
        });

        it('should list products', async () => {
            let res = await api.listProducts();
            res.data.should.be.an('array');
            res.data[0].should.have.property('id');
            res.data[0].should.have.property('attributes');
            res.data[0].should.have.property('type');
            res.data[0].attributes.should.have.property('name');
            res.data[0].attributes.should.have.property('type');
            res.data[0].attributes.should.have.property('sku');
            res.data[0].attributes.should.have.property('description');
            res.data[0].attributes.should.have.property('manufacturer');
            res.data[0].attributes.should.have.property('barcode');
            res.data[0].attributes.should.have.property('price');
            res.data[0].attributes.should.have.property('imageLink');
            res.data[0].attributes.should.have.property('contracts');
        });

        it('should create a product', async () => {
        });

        it('should get product by ID', async () => {
        });

        it('should delete product', async () => {
        });
    });
    describe('Orders', async () => {
        let order_1, order_2;
        before(async () => {
            const body_1 = {
                data: {
                    type: 'order',
                    id: new Date(),
                    attributes: {
                        merchantReference1: '001',
                        merchantReference2: '002',
                        customer: {
                            firstName: 'Another',
                            lastName: 'Postman',
                            email: 'guy+postman@joinclyde.com',
                            phone: '212-217-0541',
                            address1: '579 Broadway',
                            address2: '2C',
                            city: 'New York',
                            province: 'NY',
                            zip: '10013',
                            country: 'US',
                            addressType: 'shipping',
                        },
                        contractSales: [],
                        lineItems: [
                            {
                                id: 'CUSTOMER_01',
                                productSku: 'HSG007',
                                price: 199.95,
                                quantity: 1,
                                serialNumber: '001',
                            },
                        ],
                    },
                },
            };
            order_1 = await api.createOrder(body_1);
        });

        after(async () => {
        });

        it('should create an order', async () => {
            order_1.should.exist;
        });

        it.skip('should list orders', async () => {
            let res = await api.listOrders();
            res.data.should.be.an('array');
            res.data[0].should.have.property('id');
            res.data[0].should.have.property('attributes');
            res.data[0].should.have.property('type');
            res.data[0].attributes.should.have.property('name');
            res.data[0].attributes.should.have.property('type');
            res.data[0].attributes.should.have.property('sku');
            res.data[0].attributes.should.have.property('description');
            res.data[0].attributes.should.have.property('manufacturer');
            res.data[0].attributes.should.have.property('barcode');
            res.data[0].attributes.should.have.property('price');
            res.data[0].attributes.should.have.property('imageLink');
            res.data[0].attributes.should.have.property('contracts');
        });

        it.skip('should create an order', async () => {
            order_1.should.have.property('id');
            order_2.should.have.property('id');
        });

        it('should get order by ID', async () => {
            let res = await api.getOrderById(order_1.data.id);
            res.data.should.have.property('id');
        });

        it('should fail to get order due to false ID', async () => {
            try {
                let res = await api.getOrderById(123);
                res.should.not.exist;
            } catch (e) {
                e.message.should.contain(
                    'No order matching the provided ID exists for this shop"'
                );
            }
        });

        it('should delete product', async () => {
        });
    });
});
