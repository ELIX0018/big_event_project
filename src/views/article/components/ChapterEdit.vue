<script setup>
import { ref, nextTick } from 'vue';
import { ElMessage } from 'element-plus';
import { QuillEditor } from '@vueup/vue-quill';
import '@vueup/vue-quill/dist/vue-quill.snow.css';

const emit = defineEmits(['add-chapter', 'edit-chapter']);

const drawer = ref(false);
const formRef = ref(null);
const defaultForm = {
    title: '',
    content: '',
    state: '编辑中'
};
const formModel = ref({ ...defaultForm });
const currentArticleId = ref(null);

const open = (articleId, chapter = null) => {
    drawer.value = true;
    currentArticleId.value = articleId;
    
    if (formRef.value) {
        formRef.value.clearValidate();
    }

    if (chapter?.id) {
        formModel.value = {
            id: chapter.id,
            title: chapter.title || '',
            content: chapter.content || '',
            state: chapter.state || '编辑中'
        };
    } else {
        formModel.value = { ...defaultForm };
    }

    nextTick(() => {
        const titleInput = document.querySelector('.el-drawer .el-input__inner');
        if (titleInput) titleInput.focus();
    });
};

const onSave = (state) => {
    if (!formModel.value.title.trim()) {
        ElMessage.error('请输入章节标题');
        return;
    }
    
    formModel.value.state = state;
    const newChapter = { ...formModel.value };
    newChapter.article_id = currentArticleId.value;
    newChapter.pub_date = new Date().toISOString().split('T')[0];

    if (!newChapter.id) {
        newChapter.id = Date.now();
        emit('add-chapter', newChapter);
        ElMessage.success(state === '发布' ? '章节发布成功' : '章节存稿成功');
    } else {
        emit('edit-chapter', newChapter);
        ElMessage.success(state === '发布' ? '章节编辑并发布成功' : '章节编辑并存稿成功');
    }

    drawer.value = false;
    formModel.value = { ...defaultForm };
};

defineExpose({ open });
</script>

<template>
    <el-drawer 
        v-model="drawer" 
        :title="formModel.id ? '编辑章节' : '添加章节'" 
        size="70%"
        destroy-on-close
    >
        <el-form 
            :model="formModel" 
            ref="formRef" 
            label-width="80px"
        >
            <el-form-item label="章节标题">
                <el-input v-model="formModel.title" placeholder="请输入章节标题"></el-input>
            </el-form-item>
            
            <el-form-item label="章节状态">
                <el-select v-model="formModel.state" style="width: 200px;">
                    <el-option label="编辑中" value="编辑中"></el-option>
                    <el-option label="发布" value="发布"></el-option>
                </el-select>
            </el-form-item>
            
            <el-form-item label="章节内容">
                <div class="editor-container">
                    <quill-editor 
                        v-model="formModel.content" 
                        content-type="html" 
                        theme="snow"
                        :options="{
                            placeholder: '请输入章节内容...',
                            modules: {
                                toolbar: [
                                    ['bold', 'italic', 'underline', 'strike'],
                                    [{ 'header': [1, 2, 3, false] }],
                                    [{ 'list': 'ordered' }, { 'list': 'bullet' }],
                                    [{ 'align': [] }],
                                    ['link', 'image']
                                ]
                            }
                        }"
                    />
                </div>
            </el-form-item>
            
            <el-form-item>
                <el-button type="primary" @click="onSave('发布')">发布</el-button>
                <el-button type="info" @click="onSave('编辑中')" style="margin-left: 10px;">存稿</el-button>
                <el-button @click="drawer = false" style="margin-left: 10px;">取消</el-button>
            </el-form-item>
        </el-form>      
    </el-drawer> 
</template>

<style scoped>
.editor-container {
  width: 100%;
  min-height: 300px;
  border: 1px solid #e5e7eb;
  border-radius: 6px;
}

.el-form-item:last-child {
  margin-top: 20px;
}
</style>
