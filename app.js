const express = require('express');
const cors = require('cors');
const { Sequelize, DataTypes } = require("sequelize");

const app = express();
app.use(cors());
app.use(express.json());

const port = 3000;

// ✅ Fix typo in DB name
const db = new Sequelize('libreryManagement', 'root', 'Sanoj@500r7', {
    host: 'localhost',
    dialect: 'mysql'
});

// ✅ Define Model
const User = db.define('users', {
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true
    },
    name: {
        type: DataTypes.STRING,
        allowNull: true
    },
    fine: {
        type: DataTypes.INTEGER,
        defaultValue: 0
    },
    inactive: {                    // 👈 new column added here
        type: DataTypes.BOOLEAN,
        defaultValue: false        // false = active, true = deleted/inactive
    }
});

// ✅ Connect & Sync DB
db.authenticate()
  .then(() => console.log("✅ Database connected"))
  .catch(err => console.error("❌ Database connection failed:", err));

db.sync({alter :true}).then(() => console.log("✅ Tables synced"));

// ✅ Route to add new user (or book name)
app.post('/addbook', async (req, res) => {
    const { name} = req.body;
    try {
        const newBook = await User.create({ name});
        console.log('✅ Added:', newBook.toJSON());
        res.json(newBook);
    } catch (err) {
        console.error('❌ Error:', err);
        res.status(500).json({ error: err.message });
    }
});

app.get('/getbooks', async (req, res) => {
    try {
       const  books = await User.findAll({ where: { inactive: false} });

        res.json(books);
    }
    catch (err) {
        console.error('❌ Error:', err);
        res.status(500).json({ error: err.message });
    }
});
app.delete('/deletebook/:id', async (req, res) => {
    const { id } = req.params;
    try {
        await User.update({ inactive: true },{ where: { id: id } });
    } catch (err) {
        console.error('❌ Error:', err);
        res.status(500).json({ error: err.message });
    }
});
app.put('/updatebook/:id', async (req, res) => {
    const { id } = req.params;  
    try {
        const book = await User.findByPk(id);
        if (book) {
            book.inactive = true;
            console.log(book);
            await book.save();
            console.log('✅ Updated book id:', id);
            res.json(book);
        } else {
            res.status(404).json({ error: 'Book not found' });
        }   
    } catch (err) {
        console.error('❌ Error:', err);
        res.status(500).json({ error: err.message });
    }
});

app.put('/updatefine/:id', async (req, res) => {
    const { id } = req.params;
    const { fine } = req.body;
    try {
        const book = await User.findByPk(id);
        if (book) {
            book.fine = fine;
            await book.save();
            console.log('✅ Updated fine for book id:', id);
            res.json(book);
        } else {
            res.status(404).json({ error: 'Book not found' });
        }
    } catch (err) {
        console.error('❌ Error:', err);
        res.status(500).json({ error: err.message });
    }
});

app.listen(port, () => {
    console.log(`🚀 Server running at http://localhost:${port}`);
});
