"""
Google Drive service for handling file uploads and management
"""

import os
import json
import logging

logger = logging.getLogger(__name__)

try:
    from googleapiclient.discovery import build
    from googleapiclient.http import MediaIoBaseUpload
    from google.oauth2.service_account import Credentials
    from google.auth.transport.requests import Request
    from io import BytesIO
    GOOGLE_DRIVE_AVAILABLE = True
except ImportError:
    logger.warning("Google Drive API libraries not installed. File upload to Google Drive will be disabled.")
    GOOGLE_DRIVE_AVAILABLE = False

class GoogleDriveService:
    def __init__(self, credentials_path=None):
        """
        Initialize Google Drive service
        
        Args:
            credentials_path (str): Path to service account credentials JSON file
        """
        self.credentials_path = credentials_path or os.getenv('GOOGLE_DRIVE_CREDENTIALS_PATH')
        self.service = None
        self.main_folder_id = None
        self.available = GOOGLE_DRIVE_AVAILABLE
        
        if self.available:
            self._initialize_service()
        else:
            logger.warning("Google Drive service unavailable - install 'google-api-python-client' package")
        
    def _initialize_service(self):
        """Initialize the Google Drive API service"""
        if not self.available:
            logger.error("Google Drive API libraries not available")
            return False
            
        try:
            if not self.credentials_path or not os.path.exists(self.credentials_path):
                logger.error(f"Google Drive credentials not found at: {self.credentials_path}")
                return False
                
            #define the scopes
            SCOPES = ['https://www.googleapis.com/auth/drive.file']
            
            # Load credentials from service account file
            credentials = Credentials.from_service_account_file(
                self.credentials_path, scopes=SCOPES
            )
            
            #build the service
            self.service = build('drive', 'v3', credentials=credentials)
            
            #get or create main folder
            self.main_folder_id = self._get_or_create_main_folder()
            
            logger.info("Google Drive service initialized successfully")
            return True
            
        except Exception as e:
            logger.error(f"Failed to initialize Google Drive service: {str(e)}")
            return False
    
    def _get_or_create_main_folder(self):
        """Get or create the main 'TestLab Files' folder"""
        try:
            folder_name = "TestLab Files"
            
            #search for existing folder
            query = f"name='{folder_name}' and mimeType='application/vnd.google-apps.folder' and trashed=false"
            results = self.service.files().list(q=query, fields="files(id, name)").execute()
            folders = results.get('files', [])
            
            if folders:
                folder_id = folders[0]['id']
                logger.info(f"Found existing main folder: {folder_id}")
                return folder_id
            
            #create new folder if not found
            folder_metadata = {
                'name': folder_name,
                'mimeType': 'application/vnd.google-apps.folder'
            }
            
            folder = self.service.files().create(
                body=folder_metadata,
                fields='id'
            ).execute()
            
            folder_id = folder.get('id')
            logger.info(f"Created main folder: {folder_id}")
            return folder_id
            
        except Exception as e:
            logger.error(f"Failed to get/create main folder: {str(e)}")
            return None
    
    def _get_or_create_model_folder(self, model_name):
        #get or create a folder for the specific model
        try:
            if not self.main_folder_id:
                logger.error("Main folder not available")
                return None
                
            #search for existing model folder
            query = f"name='{model_name}' and mimeType='application/vnd.google-apps.folder' and '{self.main_folder_id}' in parents and trashed=false"
            results = self.service.files().list(q=query, fields="files(id, name)").execute()
            folders = results.get('files', [])
            
            if folders:
                folder_id = folders[0]['id']
                logger.info(f"Found existing model folder for {model_name}: {folder_id}")
                return folder_id
            
            #create new folder if not found
            folder_metadata = {
                'name': model_name,
                'mimeType': 'application/vnd.google-apps.folder',
                'parents': [self.main_folder_id]
            }
            
            folder = self.service.files().create(
                body=folder_metadata,
                fields='id'
            ).execute()
            
            folder_id = folder.get('id')
            logger.info(f"Created model folder for {model_name}: {folder_id}")
            return folder_id
            
        except Exception as e:
            logger.error(f"Failed to get/create model folder for {model_name}: {str(e)}")
            return None
    
    def upload_file(self, file_content, filename, model_name, mime_type='application/octet-stream'):
        """
        Upload a file to Google Drive
        
        Args:
            file_content: File content (bytes or file-like object)
            filename (str): Name of the file
            model_name (str): Model name for folder organization
            mime_type (str): MIME type of the file
            
        Returns:
            dict: File information including URL and file ID, or None if failed
        """
        if not self.available:
            logger.error("Google Drive service not available")
            return None
            
        try:
            if not self.service:
                logger.error("Google Drive service not initialized")
                return None
            
            #get or create model folder
            model_folder_id = self._get_or_create_model_folder(model_name)
            if not model_folder_id:
                logger.error(f"Failed to get model folder for {model_name}")
                return None
            
            #prepare file content
            if isinstance(file_content, bytes):
                file_stream = BytesIO(file_content)
            else:
                file_stream = file_content
            
            # File metadata
            file_metadata = {
                'name': filename,
                'parents': [model_folder_id]
            }
            
            # Upload the file
            media = MediaIoBaseUpload(file_stream, mimetype=mime_type, resumable=True)
            file = self.service.files().create(
                body=file_metadata,
                media_body=media,
                fields='id, name, webViewLink, webContentLink'
            ).execute()
            
            file_id = file.get('id')
            
            # Make file publicly readable (optional)
            self._make_file_public(file_id)
            
            # Get the public URL
            public_url = f"https://drive.google.com/file/d/{file_id}/view"
            
            result = {
                'id': file_id,
                'name': filename,
                'url': public_url,
                'drive_url': file.get('webViewLink'),
                'download_url': file.get('webContentLink'),
                'model_folder': model_name
            }
            
            logger.info(f"Successfully uploaded file {filename} to Google Drive: {file_id}")
            return result
            
        except Exception as e:
            logger.error(f"Failed to upload file {filename}: {str(e)}")
            return None
    
    def _make_file_public(self, file_id):
        """Make a file publicly readable (optional)"""
        try:
            permission = {
                'type': 'anyone',
                'role': 'reader'
            }
            
            self.service.permissions().create(
                fileId=file_id,
                body=permission
            ).execute()
            
            logger.info(f"Made file public: {file_id}")
            
        except Exception as e:
            logger.warning(f"Failed to make file public {file_id}: {str(e)}")
    
    def delete_file(self, file_id):
        """Delete a file from Google Drive"""
        try:
            self.service.files().delete(fileId=file_id).execute()
            logger.info(f"Deleted file: {file_id}")
            return True
            
        except Exception as e:
            logger.error(f"Failed to delete file {file_id}: {str(e)}")
            return False
    
    def list_files_in_model_folder(self, model_name):
        """List all files in a model folder"""
        try:
            model_folder_id = self._get_or_create_model_folder(model_name)
            if not model_folder_id:
                return []
            
            query = f"'{model_folder_id}' in parents and trashed=false"
            results = self.service.files().list(
                q=query,
                fields="files(id, name, webViewLink, webContentLink, createdTime)"
            ).execute()
            
            files = results.get('files', [])
            
            # Format the results
            formatted_files = []
            for file in files:
                formatted_files.append({
                    'id': file['id'],
                    'name': file['name'],
                    'url': f"https://drive.google.com/file/d/{file['id']}/view",
                    'drive_url': file.get('webViewLink'),
                    'download_url': file.get('webContentLink'),
                    'created_time': file.get('createdTime')
                })
            
            return formatted_files
            
        except Exception as e:
            logger.error(f"Failed to list files in model folder {model_name}: {str(e)}")
            return []

# Global instance
drive_service = GoogleDriveService()