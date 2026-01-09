const Blog = require('../modles/blog');
// blog_index, blog_deatails, blog_create_get, blog_create_post, blog_delete

const blog_index = (req, res) => {
    Blog.find().sort({ createdAt: -1 })
        .then((result) => {
            // Ensure likes and comments are defined
            const blogs = result.map(blog => ({
                ...blog._doc,
                likes: blog.likes || 0,
                comments: blog.comments || []
            }));

            res.render('blogs/index', { title: 'All Blogs', blogs: blogs });
        })
        .catch((err) => {
            console.log(err);
        });
};


const blog_details = (req, res) => {
    const id = req.params.id;
    Blog.findById(id)
    .then(result => {
      res.render('blogs/details', { blog: result, title: 'Blog Details' });
    })
    .catch(err => {
      res.status(404).render('404', { title: 'Blog not found' });
    });
}

// Show create blog form
const blog_create_get = (req, res) => {
  res.render('blogs/create', { title: 'Create a New Blog' });
};



const blog_create_post = (req, res) => {
    let imagePath = "";

    // 1. If user used image URL
    if (req.body.imageURL && req.body.imageURL.trim() !== "") {
        imagePath = req.body.imageURL;

    // 2. If user uploaded a file
    } else if (req.file) {
        imagePath = "/uploads/" + req.file.filename;
    }

    const blog = new Blog({
        title: req.body.title,
        snippet: req.body.snippet,
        body: req.body.body,
        image: imagePath
    });

    blog.save()
        .then(() => res.redirect('/blogs'))
        .catch(err => console.log(err));
};



const blog_delete = (req, res) => {
    const id = req.params.id;

    Blog.findByIdAndDelete(id)
    .then(result => {
      res.json({ redirect: '/blogs' });
    })
    .catch(err => {
        console.log(err);
    })
}

module.exports = {
   blog_index,
   blog_details,
   blog_create_get,
   blog_create_post,
   blog_delete,

};