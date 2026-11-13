const amqp = require("amqplib");

let connection, channel;

async function connect() {
  try {
    connection = await amqp.connect(process.env.RABBITMQ_URL);
    
    connection.on("error", (error) => {
      console.log("RabbitMQ connection error:", error.message);
      connection = null;
      channel = null;
    });
    
    connection.on("close", () => {
      console.log("RabbitMQ connection closed");
      connection = null;
      channel = null;
    });
    
    channel = await connection.createChannel();
    
    channel.on("error", (error) => {
      console.log("RabbitMQ channel error:", error.message);
      channel = null;
    });
    
    console.log("Connected to RabbitMQ");
  } catch (error) {
    console.log("Failed to connect to RabbitMQ:", error.message);
  }
}

async function subscribeToQueue(queueName, callback) {
  if (!channel) await connect();
  try {
    await channel.assertQueue(queueName);
    channel.consume(queueName, (message) => {
      if (message) {
        callback(message.content.toString());
        channel.ack(message);
      }
    });
  } catch (error) {
    console.log("Error subscribing to queue:", error.message);
  }
}

async function publishToQueue(queueName, data) {
  if (!channel) await connect();
  try {
    await channel.assertQueue(queueName);
    channel.sendToQueue(queueName, Buffer.from(data));
  } catch (error) {
    console.log("Error publishing to queue:", error.message);
  }
}

module.exports = {
  subscribeToQueue,
  publishToQueue,
  connect,
};
