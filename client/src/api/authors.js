import {request} from './request';
export const listAuthors=()=>request('/authors');
export const addAuthor=body=>request('/authors',{method:'POST',body});
export const deleteAuthor=id=>request('/authors/'+id,{method:'DELETE'});
