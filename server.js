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
* Published URL: ___________________________________________________________
*
********************************************************************************/




const express = require("express");
const app = express();
const HTTP_PORT = 8080;
const projectData = require("./modules/projects");

app.use(express.static('public'));
app.set('view engine','ejs');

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





