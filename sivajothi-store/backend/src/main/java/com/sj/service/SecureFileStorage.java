package com.sj.service;

import java.io.IOException;
import java.nio.file.*;
import java.util.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

@Service
public class SecureFileStorage {
  public record Stored(String name, String contentType, long size, String originalName) {}
  private final Path root;
  public SecureFileStorage(@Value("${app.storage-dir:../private-storage}") String configured) {
    root=Paths.get(configured).toAbsolutePath().normalize();
  }
  public Stored saveImage(MultipartFile file) {
    byte[] b=bytes(file); String ext=extension(file.getOriginalFilename());
    boolean png=ext.equals("png")&&b.length>8&&b[0]==(byte)0x89&&b[1]=='P'&&b[2]=='N'&&b[3]=='G';
    boolean jpg=(ext.equals("jpg")||ext.equals("jpeg"))&&b.length>3&&(b[0]&255)==255&&(b[1]&255)==216&&(b[2]&255)==255;
    if(!png&&!jpg)throw bad("Upload a valid PNG or JPEG image.");
    return write("media",b,ext,png?"image/png":"image/jpeg",file.getOriginalFilename());
  }
  public Stored saveDocument(MultipartFile file) {
    byte[] b=bytes(file);String ext=extension(file.getOriginalFilename());String type;
    if(ext.equals("pdf")&&starts(b,"%PDF-"))type="application/pdf";
    else if(ext.equals("png")&&b.length>8&&b[0]==(byte)0x89&&b[1]=='P'&&b[2]=='N'&&b[3]=='G')type="image/png";
    else if((ext.equals("jpg")||ext.equals("jpeg"))&&b.length>3&&(b[0]&255)==255&&(b[1]&255)==216&&(b[2]&255)==255)type="image/jpeg";
    else if(Set.of("docx","xlsx").contains(ext)&&b.length>4&&b[0]=='P'&&b[1]=='K')type=ext.equals("docx")?"application/vnd.openxmlformats-officedocument.wordprocessingml.document":"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
    else if(Set.of("doc","xls").contains(ext)&&b.length>8&&(b[0]&255)==0xd0&&(b[1]&255)==0xcf)type=ext.equals("doc")?"application/msword":"application/vnd.ms-excel";
    else throw bad("File type does not match a supported PDF, image, Word, or Excel file.");
    return write("documents",b,ext,type,file.getOriginalFilename());
  }
  public Path mediaPath(String name){return safe("media",name);}
  public Path documentPath(String name){return safe("documents",name);}
  public void deleteDocument(String name){try{Files.deleteIfExists(documentPath(name));}catch(IOException ex){throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR,"Could not remove document.");}}
  private Stored write(String dir,byte[] bytes,String ext,String type,String original){String name=UUID.randomUUID()+"."+ext;Path target=safe(dir,name);try{Files.createDirectories(target.getParent());Files.write(target,bytes,StandardOpenOption.CREATE_NEW);}catch(IOException ex){throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR,"Could not store uploaded file.");}return new Stored(name,type,bytes.length,original==null?"upload."+ext:Paths.get(original).getFileName().toString());}
  private Path safe(String folder,String name){if(name==null||!name.matches("[a-fA-F0-9-]{36}\\.[a-z0-9]{2,5}"))throw new ResponseStatusException(HttpStatus.NOT_FOUND);Path dir=root.resolve(folder).normalize();Path file=dir.resolve(name).normalize();if(!file.startsWith(dir))throw new ResponseStatusException(HttpStatus.NOT_FOUND);return file;}
  private static byte[] bytes(MultipartFile file){if(file==null||file.isEmpty()||file.getSize()>10L*1024*1024)throw bad("Choose a file no larger than 10 MB.");try{return file.getBytes();}catch(IOException ex){throw bad("Could not read uploaded file.");}}
  private static boolean starts(byte[] bytes,String s){byte[] prefix=s.getBytes(java.nio.charset.StandardCharsets.US_ASCII);if(bytes.length<prefix.length)return false;for(int i=0;i<prefix.length;i++)if(bytes[i]!=prefix[i])return false;return true;}
  private static String extension(String name){if(name==null||!name.contains("."))throw bad("A file extension is required.");String ext=name.substring(name.lastIndexOf('.')+1).toLowerCase(Locale.ROOT);if(!Set.of("pdf","jpg","jpeg","png","doc","docx","xls","xlsx").contains(ext))throw bad("That file extension is not supported.");return ext;}
  private static ResponseStatusException bad(String message){return new ResponseStatusException(HttpStatus.BAD_REQUEST,message);}
}
