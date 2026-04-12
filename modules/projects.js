require('dotenv').config();
require('pg');
const Sequelize = require('sequelize');
// const projectData = require("../data/projectData.json");
// const sectorData = require("../data/sectorData.json");

let sequelize = new Sequelize(process.env.PGDATABASE, process.env.PGUSER, process.env.PGPASSWORD, {
  host: process.env.PGHOST,
  dialect: 'postgres',
  port: 5432,
  dialectOptions: {
    ssl: { rejectUnauthorized: false },
  },
});

const Sector = sequelize.define('Sector',{id:{type: Sequelize.INTEGER, primaryKey:true, autoIncrement:true},
    sector_name:Sequelize.STRING},
    {
    createdAt: false, 
    updatedAt: false,
  }
    );

const Project = sequelize.define('Project',{id:{type: Sequelize.INTEGER, primaryKey:true, autoIncrement:true},
title:Sequelize.STRING, feature_img_url:Sequelize.STRING,summary_short:Sequelize.TEXT,intro_short:Sequelize.TEXT,
impact:Sequelize.TEXT,original_source_url:Sequelize.STRING},
{
    createdAt: false,
    updatedAt: false,
  }
);

Project.belongsTo(Sector, {foreignKey: 'sector_id'});

//let projects = [];

function Initialize(){
    return new Promise((resolve, reject)=>{
        // try{
        //     projectData.forEach(proj =>{
        //         const Matchsector = sectorData.find(sector=>sector.id === proj.sector_id);

        //         projects.push({
        //             ...proj,
        //             sector: Matchsector ? Matchsector.sector_name : "No sector ID"
        //         });
        //     });
        //     resolve();

        // } catch (err){
        //     reject("Initialize Failed");

        // }
        sequelize.sync().then(()=>{
            resolve();
        }).catch((err)=>{
            reject("Initialize Failed");
        });
    });
}

function getAllProjects(){
    return new Promise((resolve,reject)=>{
        // if(projects.length >0){
        //     resolve(projects);
        // } else{
        //     reject("Can't Get Projects");
        // }
        Project.findAll({include: [Sector]}).then((data)=>{
            if(data.length > 0){
            resolve(data);}
            else{
                reject("Can't Get Projects");
            }
        });
    });

}

function getProjectById(projectId){
    return new Promise((resolve,reject)=>{
        // const matchId = projects.find(proj => proj.id == projectId);
        // if(matchId){
        //     resolve(matchId);

        // } else{
        //     reject("Can't find project matching with Id");
        // }
         Project.findAll({include: [Sector],
            where: {id: projectId}
         }).then((data)=>{
            if(data.length > 0){
            resolve(data[0]);}
            else{
                reject("Unable to find requested project");
            }
        });

    });

}

function getProjectBySector(sector){
    return new Promise((resolve,reject)=>{
        // const matchSector = projects.filter(proj => proj.sector.toLowerCase().includes(sector.toLowerCase())
        // );

        // if(matchSector.length > 0){
        //     resolve(matchSector);
        // } else{
        //     reject("Can't find project matching with sector name");
        // }
         Project.findAll({include: [Sector],
            where: {'$Sector.sector_name$': {[Sequelize.Op.iLike]: `%${sector}%`}}
         }).then((data)=>{
            if(data.length > 0){
            resolve(data);}
            else{
                reject("Unable to find requested project");
            }
        });

    });

}

function addProject(projectData){
    return new Promise((resolve, reject)=>{
        Project.create(projectData).then(()=>{
            resolve();
        }).catch((err)=>{
            reject(err.errors[0].message);

        });
    });
}

function editProject(id,projectData){
    return new Promise((resolve,reject)=>{
        Project.update(projectData,{
            where:{id: id}
        }).then(()=>{
            resolve();
        }).catch((err)=>{
            reject(err.errors[0].message);
        });
    })
}

function deleteProject(id){
    return new Promise((resolve,reject)=>{
        Project.destroy({
            where:{id: id}
        }).then(()=>{
            resolve();
        }).catch((err)=>{
            reject(err.errors[0].message);
        });
    });

}

module.exports = {
    Initialize,
    getAllProjects,
    getProjectById,
    getProjectBySector,
    addProject,
    editProject,
    deleteProject
};

// sequelize
// .sync()
// .then( async () => {
//   try{
//     await Sector.bulkCreate(sectorData); 
//     await Project.bulkCreate(projectData);

//     await sequelize.query(`SELECT setval(pg_get_serial_sequence('"Sectors"', 'id'), (SELECT MAX(id) FROM "Sectors"))`);
//     await sequelize.query(`SELECT setval(pg_get_serial_sequence('"Projects"', 'id'), (SELECT MAX(id) FROM "Projects"))`);

//     console.log("-----");
//     console.log("data inserted successfully");
//   }catch(err){
//     console.log("-----");
//     console.log(err.message);

//     // NOTE: If you receive the error:

//     // insert or update on table "Projects" violates foreign key constraint "Projects_sector_id_fkey"
//     // it is because you have a "project" in your collection that has a "sector_id" that does not exist in "sectorData".   
//     // To fix this, use PgAdmin to delete the newly created "Sectors" and "Projects" tables, fix the error in your .json files and re-run this code
//   }

//   process.exit();
// })
// .catch((err) => {
//   console.log('Unable to connect to the database:', err);
// });

