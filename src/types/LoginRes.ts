export interface LoginRes {
    access_token:   string;
    refresh_token:  null;
    token_type:     string;
    expires_in:     string;
    verified:       number;
    role:           string;
    loginType:      string;
    profilePending: number;
    firstTimeUser:  number;
    suid:           number;
    phoneNumber:    string; 
}


export interface OtpResponse {
    name:           string;
    avatarUrl:      string;
    phone:          string;
    email:          string;
    userId:         string;
    agreeTAndC:     number;
    access_token:   string;
    refresh_token:  string;
    token_type:     string;
    expires_in:     string;
    verified:       number;
    role:           string;
    loginType:      string;
    profilePending: number;
    firstTimeUser:  number;
    suid:           number;
}

export interface ProfileResponse {
    name:       string;
    avatarUrl:  string;
    phone:      string;
    email:      string;
    userId:     string;
    dob:        null;
    birthDate:  number;
    annivDate:  number;
    gender:     string;
    agreeTAndC: number;
    suid:       number;
}

export interface ApiErrorResponse {
    code:         string; 
    message:      string;
    severity:     string; 
}
