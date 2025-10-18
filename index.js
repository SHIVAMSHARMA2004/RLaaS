import express from 'express';

const app = express();
const PORT = 3000;
const users_map = {
    'shivam' : 10,
    'john' : 50,
    'alice' : 20
}

app.get('/', (req, res) => {
  const user = req.query.user;
  if (user && user in users_map) {
    if(users_map[user] > 0) {
        users_map[user] -= 1;
        res.send(`Hello, ${user}! Your req remaining is: ${users_map[user]}`);
    } else {
        res.send(`Hello, ${user}! You have exhausted your req limit.`);
    }
  } else {
    res.send('User not found');
  }
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
