import { Router } from "express";
import { upload } from "../../config/multer";
import { propertyController } from "./property.controller";
import { Role } from "../user/user.interface";
import { checkAuth } from "../middleware/auth.middleware";

const router = Router();

router.post(
  "/create-property",
  checkAuth(Role.MANAGER),
  upload.array("images", 10), 
  propertyController.createProperty,
);

router.get('/',propertyController.getAllProperties);
router.get('/allproperty',checkAuth(Role.ADMIN),propertyController.getAllPropertiesforAdmin);
router.get('/own-property',checkAuth(Role.ADMIN,Role.MANAGER,Role.USER),propertyController.getAllPropertiesByUser);
router.get('/:id',propertyController.getSingleProperty);
router.delete('/:id',checkAuth(Role.ADMIN,Role.MANAGER,Role.USER),propertyController.deleteProperty);
router.patch('/property-status/:id',checkAuth(Role.ADMIN),propertyController.updatePropertyStatus);
router.get("/count/:managerId",propertyController.getOwnAllPropertyCount);
router.get("/compare/searchTerm",propertyController.getPropertyByName);

export const propertyRouter = router;
