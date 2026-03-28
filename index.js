import express from "express";
import path from 'path'
import { MongoClient, ObjectId } from "mongodb";

const app = express();
const publicPath = path.resolve('public')
app.use(express.static(publicPath));
app.set("view engine", 'ejs')

const dbName = "todo-project"
const collectionName = 'todo'
const url = "mongodb://localhost:27017"
const client = new MongoClient(url)

const connection = async () => {
    const connect = await client.connect();
    return connect.db(dbName)
}
app.use(express.urlencoded({ extended: false }))
app.get("/", async (req, resp) => {
    const db = await connection();
    const collection = db.collection(collectionName)
    const result = await collection.find().toArray();
    // console.log(result)

    resp.render("list", { result })
})

app.get("/add", (req, resp) => {
    resp.render('add')
})

app.post("/add", async (req, resp) => {
    const db = await connection();
    const collection = db.collection(collectionName);
    const result = await collection.insertOne(req.body)
    if (result.acknowledged) {
        resp.redirect('/')
    } else {
        resp.redirect('/add')

    }
})

app.get("/delete/:id", async (req, resp) => {
    const db = await connection();
    const collection = db.collection(collectionName);
    const result = await collection.deleteOne({ _id: new ObjectId(req.params.id) });
    if (result.acknowledged) {
        resp.redirect('/')
    } else {
        resp.send('/some error')
    }
})

app.get("/update/:id", async (req, resp) => {
    const db = await connection();
    const collection = db.collection(collectionName);
    // Ensure req.params.id is a valid 24-character hex string before using it
    const result = await collection.findOne({ _id: new ObjectId(req.params.id) });
    if (result) {
        console.log(result)
        resp.render("update", { result })
    }
    else {
        resp.send('/some error')
    }
})

app.post("/update", async (req, resp) => {
    const db = await connection();
    const collection = db.collection(collectionName);
    const { id, title, description } = req.body;
    const result = await collection.updateOne({ _id: new ObjectId(id) }, { $set: { title, description } });
    if (result.acknowledged) {
        resp.redirect('/')
    } else {
        resp.send('Update failed')
    }
})

app.post("/multi-delete", async (req, resp) => {
    const db = await connection();
    const collection = db.collection(collectionName);
    // console.log(req.body.selectedTask);
    let selectedTask = undefined;
    if (Array.isArray(req.body.selectedTask)) {
        selectedTask = req.body.selectedTask.map((item) => new ObjectId(item));
    } else {
        selectedTask = [new ObjectId(req.body.selectedTask)]
    }
    // console.log(selectedTask)

    const result = await collection.deleteMany({ _id: { $in: selectedTask } })
    if (result) {
        resp.redirect('/')
    } else {
        resp.send('delete failed')
    }
    // resp.send('ok')
})

app.listen(3200);