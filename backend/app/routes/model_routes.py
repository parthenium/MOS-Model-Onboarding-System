from flask import Blueprint, request, jsonify
from app.models import Model, OEM, Device, db

model_bp=Blueprint('models', __name__)

@model_bp.route('/',methods=['GET'])
def get_all_models():
    try:
        models=Model.query.all()
        return jsonify([model.to_dict() for model in models]),200
    except Exception as e:
        return jsonify({'error': str(e)}),500

@model_bp.route('/', methods=['POST'])
def create_model():
    try:
        data = request.get_json()
        
        name = data.get('name')
        version = data.get('version', '')
        description = data.get('description', '')
        
        if not name:
            return jsonify({'error': 'Model name is required'}), 400
        
        #checking if model with same name already exists
        existing_model = Model.query.filter_by(name=name).first()
        if existing_model:
            return jsonify({'error': 'Model with this name already exists'}), 400
        
        new_model = Model(
            name=name,
            version=version,
            description=description
        )
        
        db.session.add(new_model)
        db.session.commit()
        
        return jsonify(new_model.to_dict()), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@model_bp.route('/<int:model_id>',methods=['GET'])
def get_model(model_id):
    try:
        model= Model.query.get_or_404(model_id)
        return jsonify(model.to_dict()),200
    except Exception as e:
        return jsonify({'error':str(e)}),500

@model_bp.route('/<int:model_id>',methods=['PUT'])
def update_model(model_id):
    try:
        model=Model.query.get_or_404(model_id)
        data=request.get_json()
        
        if 'name' in data:
            model.name=data['name']
        if 'oemId' in data:
            model.oem_id= data['oemId']
        if 'deviceId' in data:
            model.device_id= data['deviceId']
        if 'version' in data:
            model.version=data['version']
        if 'description' in data:
            model.description=data['description']
        
        db.session.commit()
        return jsonify(model.to_dict()),200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}),500

@model_bp.route('/<int:model_id>', methods=['DELETE'])
def delete_model(model_id):
    try:
        model = Model.query.get_or_404(model_id)
        
        #check if there are any test runs using this model
        from app.models import TestRun
        test_runs_count = TestRun.query.filter_by(model_id=model_id).count()
        
        if test_runs_count > 0:
            return jsonify({
                'error': f'Cannot delete Model "{model.name}" because it is referenced by {test_runs_count} test run(s). Please delete the associated test runs first.'
            }), 400
        
        db.session.delete(model)
        db.session.commit()
        
        return jsonify({'success': True, 'message': 'Model deleted successfully'}), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500