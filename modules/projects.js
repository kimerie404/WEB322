const projectData = require("../data/projectData.json");
const sectorData = require("../data/sectorData.json");

let projects = [];

function Initialize(){
    return new Promise((resolve, reject)=>{
        try{
            projectData.forEach(proj =>{
                const Matchsector = sectorData.find(sector=>sector.id === proj.sector_id);

                projects.push({
                    ...proj,
                    sector: Matchsector ? Matchsector.sector_name : "No sector ID"
                });
            });
            resolve();

        } catch (err){
            reject("Initialize Failed");

        }
    });
}

function getAllProjects(){
    return new Promise((resolve,reject)=>{
        if(projects.length >0){
            resolve(projects);
        } else{
            reject("Can't Get Projects");
        }

    });

}

function getProjectById(projectId){
    return new Promise((resolve,reject)=>{
        const matchId = projects.find(proj => proj.id == projectId);
        if(matchId){
            resolve(matchId);

        } else{
            reject("Can't find project matching with Id");
        }
    });

}

function getProjectBySector(sector){
    return new Promise((resolve,reject)=>{
        const matchSector = projects.filter(proj => proj.sector.toLowerCase().includes(sector.toLowerCase())
        );

        if(matchSector.length > 0){
            resolve(matchSector);
        } else{
            reject("Can't find project matching with sector name");
        }

    });

}

module.exports = {
    Initialize,
    getAllProjects,
    getProjectById,
    getProjectBySector
};

