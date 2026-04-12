/********************************************************************************
* WEB322 – Assignment 02
*
* I declare that this assignment is my own work in accordance with Seneca's
* Academic Integrity Policy:
*
* https://www.senecapolytechnic.ca/about/policies/academic-integrity-policy.html
*
* Name: __Taeri Kim____ Student ID: _132418195____ Date: _2026-03-08____
*
* Published URL: https://web-322-assignment2-three.vercel.app/
*
********************************************************************************/
function ensureLogin(req, res, next) {
  if (!req.session.user) {
    res.redirect('/login');
  } else {
    next();
  }
}


require('dotenv').config();
const express = require("express");
const clientSessions = require("client-sessions");
const app = express();
const HTTP_PORT = 8080;
const projectData = require("./modules/projects");

app.use(express.static('public'));
app.use(express.urlencoded({extended:true}));
app.set('view engine','ejs');
app.use(
  clientSessions({
    cookieName: 'session',
    secret: process.env.SESSIONSECRET,
    duration: 2 * 60 * 1000,
    activeDuration: 1000 * 60,
  })
);

app.use((req, res, next) => {
res.locals.session = req.session;
next();
});

console.log("server.js started");

projectData.Initialize().then(()=>{
    app.listen(HTTP_PORT,()=>{
        console.log(`Server Port ${HTTP_PORT}`);
    });
}).catch(err=>{
        console.log(err);});

app.get("/",(req,res)=>{
    res.render("home");
});
app.get("/about",(req,res)=>{
    res.render("about");
});
app.get("/solutions/projects/:id",(req,res)=>{
    projectData.getProjectById(req.params.id)
    .then(project=>res.render("project",{project: project}))
    .catch(err=>res.status(404).render("404",{message: err}));
});
app.get("/solutions/projects",(req,res)=>{
    if (req.query.sector) {
        projectData.getProjectBySector(req.query.sector)
            .then(projects => {
                if (projects.length > 0) {
                    res.render("projects", { projects: projects });
                } else {
                    res.status(404).render("404", {
                        message: `No projects found for sector: ${req.query.sector}`
                    });
                }
            })
            .catch(err => res.status(404).render("404", { message: err }));
    } else {
        projectData.getAllProjects()
            .then(projects => res.render("projects", { projects: projects }))
            .catch(err => res.status(404).render("404", { message: err }));
    }
});

app.get("/solutions/addProject",ensureLogin,(req,res)=>{
    res.render("addProject");
});

app.post("/solutions/addProject",ensureLogin,(req,res)=>{
    projectData.addProject(req.body).then(()=>{
    res.redirect("/solutions/projects");}).catch(
        (err)=>{res.render("500", { message: `I'm sorry, but we have encountered the following error: ${err}` });}
    );
});

app.get( "/solutions/editProject/:id",ensureLogin,(req,res)=>{
    projectData.getProjectById(req.params.id).then((projectData)=>{
        res.render("editProject",{project: projectData});
    }).catch((err)=>{
        res.status(404).render("404",{message: err});
    })

});

app.post( "/solutions/editProject",ensureLogin,(req,res)=>{
    projectData.editProject(req.body.id,req.body).then(()=>{
    res.redirect("/solutions/projects");}).catch(
        (err)=>{res.render("500", { message: `I'm sorry, but we have encountered the following error: ${err}` });}
    );
});

app.get( "/solutions/deleteProject/:id",ensureLogin,(req,res)=>{
    projectData.deleteProject(req.params.id).then(()=>{
    res.redirect("/solutions/projects");}).catch(
        (err)=>{res.render("500", { message: `I'm sorry, but we have encountered the following error: ${err}` });}
    );
});

app.get("/login", (req, res) => {
    res.render("login", { errorMessage: "", userName: "" });
});

app.post("/login", (req, res) => {
    if (
        req.body.userName === process.env.ADMINUSER &&
        req.body.password === process.env.ADMINPASSWORD
    ) {
        req.session.user = {
            userName: process.env.ADMINUSER
        };

        res.redirect("/solutions/projects");
    } else {
        res.render("login", {
            errorMessage: "Invalid User Name or Password",
            userName: req.body.userName
        });
    }
});

app.get("/logout",(req,res)=>{
    req.session.reset();
    res.redirect("/");
});


//app.get("/solutions/projects/id-demo",(req,res)=>{
    //projectData.getProjectById(9)
    //.then(projects=>res.json(projects))
    //.catch(err=>res.send(err));
//});
//app.get("/solutions/projects/sector-demo",(req,res)=>{
    //projectData.getProjectBySector("agric")
    //.then(projects=>res.json(projects))
    //.catch(err=>res.send(err));
//});
app.use((req,res)=>{
    res.status(404).render("404",{
        message: "I'm sorry, we're unable to find what you're looking for"

    });
});





