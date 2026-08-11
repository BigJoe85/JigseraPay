class AppError extends Error {
    //Constructor() is a special method that runs automatically everytime we create a new AppError object using new AppError(), it recieves the arguments we pass when creating the error
    constructor(message, statusCode) {

        super(message); // calls the constructor of the parent class (Error), we pass message to it so Error sets this.message for us, without super(), "this" would not be available and the class would break

        //Store the HTTP status code on the error object, the global error hadler will use this to send the correct status code in the response
        this.statusCode = statusCode;

        //Determine if the error is a client error (4xx) or a server error (5xx) and store that on the error object as well, the global error handler will use this to send the correct status in the response
        
        this.status = String(statusCode).startsWith("4") ? "fail" : "error";



        //Mark the error as operational, this is important because we will only send operational errors to the client, programming errors will be logged but not sent to the client
        this.isOperational = true; 
        // isOperational: true means this is an expected, intentional error that we created ourselves using "new AppError()"
        //Non operational errors are unexpected bugs we didn't plan for 


        //Error.captureStackTrace() creates a .stack property on our error
        //.stack shows exactly where in the code the error was created, passing "this.constructor" exclude the AppError class itself from the stack trace, so it points to where the error was thrown, not where AppError is defined, making debugging easier

        Error.captureStackTrace(this.constructor);

    }
}

export default AppError;