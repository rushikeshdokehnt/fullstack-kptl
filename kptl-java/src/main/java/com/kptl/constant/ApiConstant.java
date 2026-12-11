package com.kptl.constant;

public class ApiConstant {

	public static final String BASE = "/api/v1";
	
	//Auth
	
	public static final String AUTH = BASE+"/auth";
	public static final String REGISTER = "/register";
	public static final String LOGIN = "/login";

	// Tower Prediction Engine Modules
	public static final String PROJECTS = BASE + "/projects";
	public static final String TOWERS = BASE + "/towers";
	public static final String TOWER_CLEARANCES = BASE + "/tower-clearances";
	public static final String TOWER_PROGRESS = BASE + "/tower-progress";
	public static final String TOWER_READINESS = BASE + "/tower-readiness";
	public static final String VENDORS_GANGS = BASE + "/vendors-gangs";
	public static final String MASTER = BASE + "/master";
	
	//Usecase APi
	public static final String USECASE = BASE + "/usecase";
	
	//Rbac 
	public static final String RBAC = BASE + "/rbac";
	
	public static final String PYTHON="/python";
	
	
	//Seven Day's plan
	public static final String PLAN="/plan";
}
