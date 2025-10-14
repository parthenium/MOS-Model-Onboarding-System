from flask import Blueprint, request, jsonify
from app.models import OEM, db
oem_bp=Blueprint('oems',__name__)


@oem_bp.route('/',methods=['GET'])
def get_all_oems():
    try:
        oems=OEM.query.all()
        return jsonify([oem.to_dict() for oem in oems]),200
    
    except Exception as e:
        return jsonify({'error':str(e)}), 500

@oem_bp.route('/',methods=['POST'])
def create_oem():
    try:
        data=request.get_json()
        name=data.get('name')
        description= data.get('description','')
        

        if not name:
            return jsonify({'error':'OEM name is required'}),400
        
        #checking if oem already exists
        existing_oem=OEM.query.filter_by(name=name).first()
        if existing_oem:
            return jsonify({'error':'OEM with this name already exists'}),400
        
        #creating new oen 
        new_oem= OEM(
            name=name,
            description=description
        )
        
        db.session.add(new_oem)
        db.session.commit()
        return jsonify(new_oem.to_dict()),201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error':str(e)}), 500

@oem_bp.route('/<int:oem_id>',methods=['GET'])
def get_oem(oem_id):
    try:
        oem=OEM.query.get_or_404(oem_id)
        return jsonify(oem.to_dict()),200
    except Exception as e:
        return jsonify({'error':str(e)}),500

@oem_bp.route('/<int:oem_id>',methods= ['PUT'])
def update_oem(oem_id):
        try:
            oem=OEM.query.get_or_404(oem_id)
            data= request.get_json()
            
            if 'name' in data:
                oem.name=data['name']
            if 'description' in data:
                oem.description= data['description']
            
            db.session.commit()
            return jsonify(oem.to_dict()), 200
        
        except Exception as e:
            db.session.rollback()
            return jsonify({'error':str(e)}),500

@oem_bp.route('/<int:oem_id>', methods=['DELETE'])
def delete_oem(oem_id):
    try:
        oem = OEM.query.get_or_404(oem_id)
        
        # Check if there are any test runs using this OEM
        from app.models import TestRun
        test_runs_count = TestRun.query.filter_by(oem_id=oem_id).count()
        
        if test_runs_count > 0:
            return jsonify({
                'error': f'Cannot delete OEM "{oem.name}" because it is referenced by {test_runs_count} test run(s). Please delete the associated test runs first.'
            }), 400
        
        db.session.delete(oem)
        db.session.commit()
        
        return jsonify({'success': True, 'message': 'OEM deleted successfully'}), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500